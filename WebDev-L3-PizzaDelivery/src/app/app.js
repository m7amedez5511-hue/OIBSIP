import express from "express";
import path from "path";
import cors from "cors";
import morgan from "morgan";
import { helmetMiddleware } from "../utils/security.js";
import routes from "../routes/index.js";
import mongoose from "mongoose";
import { errorHandler } from "../middlewares/errorHandler.js";
import { notFound } from "../middlewares/notFound.middleware.js";
import { rateLimit } from "../middlewares/rateLimit.middleware.js";
import { sendResponse } from "../utils/apiResponse.js";
const app = express();

const environment = process.env.NODE_ENV || "development";
const isDevelopment = ["dev", "development", "uat"].includes(environment);

// Required when running behind nginx reverse proxy (X-Forwarded-* headers).
app.set("trust proxy", 1);

// ## Middlewares
if (isDevelopment) {
  app.use(morgan("dev"));
}

// Security & Basic Config
app.use(helmetMiddleware);

app.use(
  cors({ origin: process.env.CLIENT_URL || false, credentials: true }),
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/public", express.static(path.join(process.cwd(), "public")));

app.get("/health", (req, res) => {
  const readyState = mongoose.connection.readyState;
  const state = ["disconnected", "connected", "connecting", "disconnecting"][readyState];

  return sendResponse(res, 200, "Health status retrieved", {
    status: readyState === 1 ? "ok" : "degraded",
    mongo: { state, readyState },
  });
});

app.get("/", (req, res) => res.send("Pizza Delivery API is running."));

app.use("/api", rateLimit());
app.use("/api/v1/", routes);

app.use(notFound);

// Global Error Handler
app.use(errorHandler);

export default app;
