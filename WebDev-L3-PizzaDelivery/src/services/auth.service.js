import { createAppError } from "../utils/apiError.js";
import mongoose from "mongoose";
import crud from "../crud/index.js";
import User from "../models/User.js";
import {
  compareToken,
  hashToken,
  signJwt,
  verifyJwt,
} from "../utils/jwt.utils.js";
import { verificationEmail } from "../utils/emailTemplates.js";
import { randomBytes } from "node:crypto";
import sendEmail from "../utils/sendEmail.js";
import { passwordResetEmail } from "../utils/emailTemplates.js";


const authCrud = crud(User);
//import { sendEmail } from "../utils/email.utils.js";
const findUserByRefreshToken = async (refreshToken) => {
  // 1. Verify the refresh token
  const { valid, decodedToken } = await verifyJwt(
    refreshToken,
    "REFRESH_TOKEN_SECRET",
  );
  // 2. Check if the token is valid and the user exists
  if (!valid || !mongoose.isValidObjectId(decodedToken?.aud)) {
    throw createAppError(401, "unauthorized");
  }
  // 3. Check if the refresh token matches the one in the database
  const user = await User.findById(decodedToken.aud).select("+refreshToken");
  // 4. Compare the refresh token with the hashed version in the database
  if (!user || !(await compareToken(refreshToken, user.refreshToken))) {
    throw createAppError(401, "unauthorized");
  }

  return user;
};
//service for user registration
export const signupService = async (userData) => {
  const { name, email, password } = userData;
  //check if user already exists
  const existingUser = await authCrud.exists({ email });
  if (existingUser) {
    throw createAppError(409, "User already exists");
  }
  //hash the password before saving
  //const hashedPassword = await hashToken(passwordHash);
  //create a new user
  const newUser = await authCrud.create({
    name,
    email,
    passwordHash: password,
  });

  // verify email
  await sendVerification(newUser);
  // 2. Return the raw tokens and safe user fields
  return {
    user: {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    },
  };
};
//service for user login
export const loginService = async ({ email, password }) => {
  // 1. Get the user with the password hash
  const user = await User.findOne({ email }).select("+passwordHash");

  // 2. Same error for wrong email or password
  const isMatch =
    user && (await compareToken(String(password), user.passwordHash));
  if (!isMatch) throw createAppError(401, "invalid_credentials");

  //if (!user.emailVerified) throw createAppError(403, "email_not_verified");
  // 3. Create tokens
  const accessToken = await signJwt(user._id, "ACCESS_TOKEN_SECRET", "User");
  const refreshToken = await signJwt(user._id, "REFRESH_TOKEN_SECRET", "User");
  // 4. Store the refresh token hash
  user.refreshToken = await hashToken(refreshToken);

  await user.save();

  return {
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    accessToken,
    refreshToken,
  };
};
//service for token refresh
export const refreshService = async (oldToken) => {
  const user = await findUserByRefreshToken(oldToken);

  const accessToken = await signJwt(user._id, "ACCESS_TOKEN_SECRET", "User");
  const refreshToken = await signJwt(user._id, "REFRESH_TOKEN_SECRET", "User");

  const rotatedUser = await User.findOneAndUpdate(
    { _id: user._id, refreshToken: user.refreshToken },
    { $set: { refreshToken: await hashToken(refreshToken) } },
    { new: true },
  );
  if (!rotatedUser) throw createAppError(401, "unauthorized");

  return { accessToken, refreshToken };
};
//logout service
export const logoutService = async (refreshToken) => {
  const user = await findUserByRefreshToken(refreshToken);
  const loggedOutUser = await authCrud.findOneAndUpdate(
    { _id: user._id, refreshToken: user.refreshToken },
    { $unset: { refreshToken: 1 } },
    { new: true },
  );
  if (!loggedOutUser) throw createAppError(401, "unauthorized");
};
//service for email verification
const sendVerification = async (user) => {
  // 1. Save the hash, email the raw token
  const token = randomBytes(32).toString("hex");
  user.verificationTokenHash = await hashToken(token);
  user.verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();
  // 2. Send the email
  const url = `${process.env.CLIENT_URL}/api/v1/auth/verify-email?id=${user._id}&token=${token}`;
  await sendEmail({ to: user.email, ...verificationEmail(url) });
};

export const verifyEmailService = async ({ id, token }) => {
  const invalid = () => createAppError(400, "invalid_or_expired_token");
  if (!mongoose.isValidObjectId(id)) throw invalid();

  // 2. Find by id, then compare
  const user = await User.findById(id).select(
    "+verificationTokenHash +verificationTokenExpiresAt",
  );
  const isMatch =
    user && (await compareToken(String(token), user.verificationTokenHash));
  if (!isMatch || !(user.verificationTokenExpiresAt > new Date()))
    throw invalid();

  // 3. Verify and remove the token
  user.emailVerified = true;
  user.verificationTokenHash = undefined;
  user.verificationTokenExpiresAt = undefined;
  await user.save();
};
//reset password service


export const forgotPasswordService = async ({email}) => {
  if (!email) throw createAppError(400, "EMAIL_REQUIRED");
  //get user by email
  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  // 1. Stay silent if the email doesn't exist
  if (!user) return;

  // 2. Save the hash, email the raw token
  const token = randomBytes(32).toString("hex");
  user.passwordResetTokenHash = await hashToken(token);
  user.passwordResetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const url = `${process.env.CLIENT_URL}/api/v1/auth/reset-password?id=${user._id}&token=${token}`;
  await sendEmail({ to: user.email, ...passwordResetEmail(url) });
};

export const resetPasswordService = async ({ id, token, password }) => {
  //create a function to throw invalid token error
  const invalid = () => createAppError(400, "invalid_or_expired_token");
  //check if id is a valid mongoose object id and password is a string with length greater than 8
  if (!mongoose.isValidObjectId(id)) throw invalid();
  //check if password is a string with length greater than 8
  if (typeof password !== "string" || password.length < 8) {
    throw createAppError(400, "weak_password");
  }

  // 3. Find by id, then compare
  const user = await User.findById(id).select(
    "+passwordResetTokenHash +passwordResetTokenExpiresAt",
  );
  const isMatch = user && (await compareToken(String(token), user.passwordResetTokenHash));
  if (!isMatch || !(user.passwordResetTokenExpiresAt > new Date())) throw invalid();

  // 4. New password, remove the tokens
  user.passwordHash = password;
  user.passwordResetTokenHash = undefined;
  user.passwordResetTokenExpiresAt = undefined;
  user.refreshToken = undefined;
  await user.save();
};