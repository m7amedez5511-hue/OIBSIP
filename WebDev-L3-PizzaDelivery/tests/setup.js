import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

const mongoCacheDir = path.join(process.cwd(), "node_modules/.cache/mongodb-binaries");
const mongoTempDir = path.join(process.cwd(), "node_modules/.cache/mongodb-tmp");
mkdirSync(mongoCacheDir, { recursive: true });
mkdirSync(mongoTempDir, { recursive: true });

const mongoServerRoot = path.join(
  process.env.ProgramFiles || "C:\\Program Files",
  "MongoDB",
  "Server",
);

if (!process.env.MONGOMS_SYSTEM_BINARY && existsSync(mongoServerRoot)) {
  const installedVersions = readdirSync(mongoServerRoot).sort((left, right) =>
    right.localeCompare(left, undefined, { numeric: true }),
  );

  for (const version of installedVersions) {
    const binary = path.join(mongoServerRoot, version, "bin", "mongod.exe");
    if (!existsSync(binary)) continue;

    process.env.MONGOMS_SYSTEM_BINARY = binary;
    const versionOutput = execFileSync(binary, ["--version"], { encoding: "utf8" });
    const installedVersion = versionOutput.match(/db version v([^\s]+)/)?.[1];
    if (installedVersion) process.env.MONGOMS_VERSION ??= installedVersion;
    break;
  }
}

Object.assign(process.env, {
  PORT: "3000",
  NODE_ENV: "test",
  MONGO_URI: "mongodb://127.0.0.1:27017/pizza_delivery_test",
  JWT_SECRET: "test-only-jwt-secret-with-more-than-thirty-two-characters",
  JWT_EXPIRES_IN: "1h",
  CLIENT_URL: "http://client.example.test",
  SMTP_HOST: "smtp.example.test",
  SMTP_PORT: "587",
  SMTP_USER: "test-user",
  SMTP_PASS: "test-password",
  EMAIL_FROM: "no-reply@example.test",
  RAZORPAY_KEY_ID: "test-key-id",
  RAZORPAY_KEY_SECRET: "test-key-secret",
  ADMIN_EMAIL: "admin@example.test",
  ADMIN_PASSWORD: "test-admin-password-123",
  LOW_STOCK_CRON: "0 * * * *",
  MONGOMS_DOWNLOAD_DIR: mongoCacheDir,
  MONGO_TEST_TMP_DIR: mongoTempDir,
});