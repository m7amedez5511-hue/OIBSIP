import zod from "zod";

export const registerSchema = zod.object({
  name: zod.string().min(3, "Name must be at least 3 characters long"),
  email: zod.string().email("Invalid email address"),
  password: zod.string().min(6, "Password must be at least 6 characters long"),
  role: zod.enum(["user", "admin"]).optional(),
});
export const loginSchema = zod.object({
  email: zod.string().email("Invalid email address"),
  password: zod.string().min(6, "Password must be at least 6 characters long"),
});

export const refreshSchema = zod.object({
  refreshToken: zod.string(),
});

export const forgotPasswordSchema = zod.object({
  email: zod.string().email("Invalid email address"),
});

const resetPasswordTokenFields = {
  id: zod.string().regex(/^[a-f\d]{24}$/i, "Invalid reset link"),
  token: zod.string().regex(/^[a-f\d]{64}$/i, "Invalid reset token"),
};

export const resetPasswordLinkSchema = zod.object(resetPasswordTokenFields);
export const resetPasswordSchema = zod.object({
  ...resetPasswordTokenFields,
  password: zod.string().min(8, "Password must be at least 8 characters long"),
});