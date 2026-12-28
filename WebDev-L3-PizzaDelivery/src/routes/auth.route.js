import express from "express";
import {
  signup,
  login,
  refresh,
  logout,
  verifyEmail,
  forgotPassword,
  resetPasswordForm,
  resetPassword,
} from "../controllers/index.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { sendResponse } from "../utils/apiResponse.js";
import {
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordLinkSchema,
  resetPasswordSchema,
} from "../validation/auth.validation.js";
import { validate } from "../middlewares/validate.js";

const router = express.Router();
//create a new user
router.post("/new", validate(registerSchema), signup);
//login user
router.post("/login", validate(loginSchema), login);

router.post("/refresh", validate(refreshSchema), refresh);
router.post("/logout", logout);

//forgot password
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
//reset password
router.get(
  "/reset-password",
  validate(resetPasswordLinkSchema, "query"),
  resetPasswordForm,
);
router.post("/reset-password", validate(resetPasswordSchema), resetPassword);
//verify email
router.get("/verify-email", verifyEmail); // no authenticate
//get current user
router.get("/me", authenticate, (req, res) =>
  sendResponse(res, 200, "Current user", req.user),
);
export default router;
