import { createAppError } from "../utils/apiError.js";

export const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) return next(createAppError(401, "UNAUTHORIZED"));
  if (!allowedRoles.includes(req.user.role)) {
    return next(createAppError(403, "FORBIDDEN"));
  }
  return next();
};

export const requireRole = authorize;