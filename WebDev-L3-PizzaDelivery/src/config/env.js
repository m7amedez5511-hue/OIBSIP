import "dotenv/config";
import cron from "node-cron";
import { z } from "zod";

const requiredText = z.string().trim().min(1, "is required");

export const envSchema = z.object({
  PORT: z
    .string()
    .regex(/^\d+$/, "must be an integer between 1 and 65535")
    .transform(Number)
    .pipe(z.number().int().min(1).max(65535)),
  NODE_ENV: z.enum(["development", "production", "test", "dev", "uat"]),
  MONGO_URI: requiredText.refine(
    (value) => /^mongodb(?:\+srv)?:\/\/\S+$/.test(value),
    "must be a valid mongodb:// or mongodb+srv:// URI",
  ),
  JWT_SECRET: z.string().trim().min(32, "must contain at least 32 characters"),
  JWT_EXPIRES_IN: z
    .string()
    .regex(/^\d+(s|m|h|d|w|y)$/, "must be a duration such as 15m, 12h, or 7d"),
  CLIENT_URL: z.string().url("must be a valid URL"),
  SMTP_HOST: requiredText,
  SMTP_PORT: z
    .string()
    .regex(/^\d+$/, "must be an integer between 1 and 65535")
    .transform(Number)
    .pipe(z.number().int().min(1).max(65535)),
  SMTP_USER: requiredText,
  SMTP_PASS: requiredText,
  EMAIL_FROM: z.string().email("must be a valid email address"),
  RAZORPAY_KEY_ID: requiredText,
  RAZORPAY_KEY_SECRET: requiredText,
  ADMIN_EMAIL: z.string().email("must be a valid email address"),
  ADMIN_PASSWORD: z.string().min(12, "must contain at least 12 characters"),
  LOW_STOCK_CRON: z.string().refine((value) => cron.validate(value), {
    message: "must be a valid cron expression",
  }),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const issues = parsedEnv.error.issues
    .map((issue) => {
      const missing = issue.message.startsWith("Invalid input: expected");
      return `  - ${issue.path.join(".")}: ${missing ? "is required" : issue.message}`;
    })
    .join("\n");
  process.stderr.write(`Environment validation failed:\n${issues}\n`);
  process.exit(1);
}

export const env = parsedEnv.data;