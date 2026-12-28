import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { createAppError } from "../utils/apiError.js";
import User from "../models/user.js";

export const authenticate = async (req, res, next) => {
  const authorization = req.get("authorization") || "";
  const [scheme, token, ...extra] = authorization.split(" ");

  if (scheme !== "Bearer" || !token || extra.length) {
    return next(createAppError(401, "UNAUTHORIZED"));
  }

   let payload;
  try {
    // 1. Same secret used in signJwt
    payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  } catch (error) {
    const code = error.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "INVALID_TOKEN";
    return next(createAppError(401, code));
  }

  // 2. The user id is in "aud"
  if (typeof payload !== "object" || !mongoose.isValidObjectId(payload.aud)) {
    return next(createAppError(401, "INVALID_TOKEN"));
  }

  const authenticatedUser = await User.findById(payload.aud).select("_id role").lean();
  if (!authenticatedUser) return next(createAppError(401, "UNAUTHORIZED"));

  req.user = authenticatedUser;
  req.auth = payload;
  return next();
};

export const isAuthorized = authenticate;
