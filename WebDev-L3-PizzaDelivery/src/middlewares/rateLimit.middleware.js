import { rateLimit as createRateLimit } from "express-rate-limit";

export const rateLimit = (options = {}) =>
  createRateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    ...options,
    handler: (req, res) =>
      res.status(429).json({
        success: false,
        message: "Too many requests, please try again later.",
        code: "RATE_LIMITED",
      }),
  });

export default rateLimit;