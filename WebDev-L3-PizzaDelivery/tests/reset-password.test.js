import { mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import mongoose from "mongoose";
import request from "supertest";

jest.unstable_mockModule("../src/config/mailer.js", () => ({
  sendMail: jest.fn(),
}));

const [{ default: app }, { default: User }, { compareToken, hashToken }, { MongoMemoryServer }] =
  await Promise.all([
    import("../src/app.js"),
    import("../src/models/User.js"),
    import("../src/utils/jwt.utils.js"),
    import("mongodb-memory-server"),
  ]);

let mongoServer;
let mongoDbPath;

beforeAll(async () => {
  mongoDbPath = await mkdtemp(path.join(process.env.MONGO_TEST_TMP_DIR, "reset-password-test-"));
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
});

describe("password reset flow", () => {
  it("renders the emailed link as a form and resets the password through POST", async () => {
    const token = "a".repeat(64);
    const user = await User.create({
      name: "Recovery User",
      email: "recovery@example.test",
      passwordHash: "old-password-123",
      passwordResetTokenHash: await hashToken(token),
      passwordResetTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    const id = String(user._id);
    const form = await request(app)
      .get("/api/v1/auth/reset-password")
      .query({ id, token });

    expect(form.status).toBe(200);
    expect(form.headers["content-type"]).toContain("text/html");
    expect(form.text).toContain('action="/api/v1/auth/reset-password"');
    expect(form.text).toContain(`name="id" value="${id}"`);
    expect(form.text).toContain(`name="token" value="${token}"`);

    const reset = await request(app)
      .post("/api/v1/auth/reset-password")
      .set("Accept", "text/html")
      .send({ id, token, password: "new-password-123" });

    expect(reset.status).toBe(200);
    expect(reset.headers["content-type"]).toContain("text/html");
    expect(reset.text).toContain("Password reset successfully");
    const updatedUser = await User.findById(id).select("+passwordHash +passwordResetTokenHash");
    expect(await compareToken("new-password-123", updatedUser.passwordHash)).toBe(true);
    expect(updatedUser.passwordResetTokenHash).toBeUndefined();
  });
});
