import { describe, expect, it } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";

describe("GET /health", () => {
  it("returns the service and Mongo connection state", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: "Health status retrieved",
      data: {
        status: "degraded",
        mongo: { state: "disconnected", readyState: 0 },
      },
    });
  });
});