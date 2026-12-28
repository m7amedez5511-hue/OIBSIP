import JWT from "jsonwebtoken";
import bcrypt from "bcryptjs";
import createError from "http-errors";
import { randomUUID } from "crypto";
import CONSTANTS from "../constants/index.js";
import { logger } from "./logger.js";
//GET JWT CONFIG FROM CONSTANTS
const { JWT_CONFIG } = CONSTANTS;
//decode jwt without verifying it
export const decodeJWT = (token) => {
  try {
    return JWT.decode(token);
  } catch (error) {
    console.error("Error decoding JWT:", error.message);
    return null;
  }
};
//sign jwt with user id and secret key and issuer
export const signJwt = (userId, secretKey, issuer = null, params = null) => {
  return new Promise((resolve, reject) => {
    const payload = { ...params, sub: `${userId}` };
    const secret = process.env[secretKey];
    const options = {
      expiresIn:
        secretKey == "ACCESS_TOKEN_SECRET"
          ? JWT_CONFIG.ACCESS_TOKEN_EXPIRE_IN
          : JWT_CONFIG.REFRESH_TOKEN_EXPIRE_IN,
      audience: `${userId}`,
      // STEP 1: Unique JWT ID per token — guarantees every issued token
      // is different even when two are created in the same second
      // (previously the refresh token was identical, breaking rotation).
      jwtid: randomUUID(),
    };

    if (issuer) {
      options.issuer = issuer;
    }

    JWT.sign(payload, secret, options, (error, token) => {
      if (error) {
        logger.error(error);
        reject(createError.InternalServerError());
      }
      resolve(token);
    });
  });
};

export const verifyJwt = async (token, secretKey) => {
  try {
    const decodedToken = JWT.verify(token, process.env[secretKey]);
    return {
      valid: true,
      expired: false,
      decodedToken,
    };
  } catch (error) {
    const message = error.name == "JsonWebTokenError" ? "Unauthorized" : error.message;

    return {
      valid: false,
      expired: message == "jwt expired" ? true : message,
      decoded: null,
    };
  }
};

//before saving the refresh token in db we will hash it and then save it in db
export const hashToken = async (token) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(token, salt);
};

export const compareToken = async (token, hashedToken) => {
  if (!hashedToken) return false;
  return bcrypt.compare(token, hashedToken);
};
