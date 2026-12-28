import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import mongoose from "mongoose";
import request from "supertest";

const sendMail = jest.fn();
jest.unstable_mockModule("../src/config/mailer.js", () => ({ sendMail }));

const [{ default: app }, { default: User }, { MongoMemoryServer }] = await Promise.all([
  import("../src/app.js"),
  import("../src/models/User.js"),
  import("mongodb-memory-server"),
]);

let mongoServer;
let mongoDbPath;

const verificationTokenFromEmail = (callIndex = 0) => {
  const html = sendMail.mock.calls[callIndex][0].html;
  const href = html.match(/href="([^"]+)"/)[1];
  return new URL(href).searchParams.get("token");
};

beforeAll(async () => {
  mongoDbPath = await mkdtemp(path.join(process.env.MONGO_TEST_TMP_DIR, "auth-test-"));
  mongoServer = await MongoMemoryServer.create({ instance: { dbPath: mongoDbPath } });
  await mongoose.connect(mongoServer.getUri());
}, 120_000);

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
  if (mongoDbPath) await rm(mongoDbPath, { recursive: true, force: true });
});

beforeEach(async () => {
  await User.deleteMany({});
  sendMail.mockReset();
  sendMail.mockResolvedValue({ messageId: "mock-message" });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("auth endpoints", () => {
  it("registers, verifies, and logs in without returning stored hashes", async () => {
    const registration = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: "user@example.test",
      password: "user-password-123",
    });

    expect(registration.status).toBe(201);
    expect(registration.body.data).toMatchObject({
      email: "user@example.test",
      role: "user",
      emailVerified: false,
    });

    const rawToken = verificationTokenFromEmail();
    const storedUser = await User.findById(registration.body.data.id).select(
      "+passwordHash +verificationTokenHash",
    );
    expect(storedUser.passwordHash).not.toBe("user-password-123");
    expect(storedUser.verificationTokenHash).toBe(
      createHash("sha256").update(rawToken).digest("hex"),
    );
    expect(JSON.stringify(registration.body)).not.toContain(rawToken);
    expect(JSON.stringify(registration.body)).not.toContain(storedUser.passwordHash);

    const verification = await request(app)
      .post("/api/auth/verify-email")
      .send({ token: rawToken });
    expect(verification.status).toBe(200);
    expect(verification.body.data.emailVerified).toBe(true);

    const login = await request(app).post("/api/auth/login").send({
      email: "user@example.test",
      password: "user-password-123",
    });
    expect(login.status).toBe(200);
    expect(login.body.data.accessToken).toEqual(expect.any(String));
    expect(login.body.data.user).not.toHaveProperty("passwordHash");
    expect(login.body.data.user).not.toHaveProperty("verificationTokenHash");
  });

  it("rejects invalid registration, duplicate email, and unverified login", async () => {
    const invalid = await request(app).post("/api/auth/register").send({ email: "bad" });
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({ success: false, code: "validation_failed" });
    expect(invalid.body.errors.length).toBeGreaterThan(0);

    const input = {
      name: "Pending User",
      email: "pending@example.test",
      password: "pending-password-123",
    };
    const first = await request(app).post("/api/auth/register").send(input);
    const duplicate = await request(app).post("/api/auth/register").send(input);
    expect(first.status).toBe(201);
    expect(duplicate.status).toBe(409);

    const login = await request(app).post("/api/auth/login").send({
      email: input.email,
      password: input.password,
    });
    expect(login.status).toBe(403);
    expect(login.body.code).toBe("EMAIL_NOT_VERIFIED");
  });

  it("keeps recovery generic and accepts a valid reset token only once", async () => {
    const registration = await request(app).post("/api/auth/register").send({
      name: "Recovery User",
      email: "recovery@example.test",
      password: "old-password-123",
    });
    expect(registration.status).toBe(201);
    const verifyToken = verificationTokenFromEmail();
    await request(app).post("/api/auth/verify-email").send({ token: verifyToken });
    sendMail.mockClear();

    const unknown = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "unknown@example.test" });
    const known = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "recovery@example.test" });
    expect(unknown.status).toBe(200);
    expect(known.status).toBe(200);
    expect(unknown.body.message).toBe(known.body.message);
    expect(sendMail).toHaveBeenCalledTimes(1);

    const resetToken = verificationTokenFromEmail();
    const invalidReset = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: "a".repeat(64), password: "new-password-123" });
    expect(invalidReset.status).toBe(400);

    const reset = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: resetToken, password: "new-password-123" });
    expect(reset.status).toBe(200);
    const reused = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: resetToken, password: "another-password-123" });
    expect(reused.status).toBe(400);

    const login = await request(app).post("/api/auth/login").send({
      email: "recovery@example.test",
      password: "new-password-123",
    });
    expect(login.status).toBe(200);
  });

  it("resends verification generically and keeps admin login separate", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Resend User",
      email: "resend@example.test",
      password: "resend-password-123",
    });
    const initialToken = verificationTokenFromEmail();
    sendMail.mockClear();

    const resend = await request(app)
      .post("/api/auth/resend-verification")
      .send({ email: "resend@example.test" });
    const unknownResend = await request(app)
      .post("/api/auth/resend-verification")
      .send({ email: "unknown@example.test" });
    expect(resend.body.message).toBe(unknownResend.body.message);
    expect(sendMail).toHaveBeenCalledTimes(1);
    const replacementToken = verificationTokenFromEmail();
    expect(replacementToken).not.toBe(initialToken);
    await request(app).post("/api/auth/verify-email").send({ token: replacementToken });

    await User.create({
      name: "Admin",
      email: "admin@example.test",
      passwordHash: await bcrypt.hash("admin-password-123", 12),
      role: "admin",
      emailVerified: true,
    });
    const publicAdminLogin = await request(app).post("/api/auth/login").send({
      email: "admin@example.test",
      password: "admin-password-123",
    });
    const adminLogin = await request(app).post("/api/admin/auth/login").send({
      email: "admin@example.test",
      password: "admin-password-123",
    });
    expect(publicAdminLogin.status).toBe(401);
    expect(adminLogin.status).toBe(200);

    const adminRegistration = await request(app).post("/api/auth/register").send({
      name: "Escalation Attempt",
      email: "attempt@example.test",
      password: "admin-password-123",
      role: "admin",
    });
    expect(adminRegistration.status).toBe(400);
  });
});