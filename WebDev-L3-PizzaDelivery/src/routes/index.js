// STEP 1: Imports
import express from "express";
import { swaggerUi, swaggerSpec } from "../../swagger.js";
import authRouter from "./auth.route.js";
import healthRouter from "./health.route.js";
import userRouter from "./user.route.js";
const router = express.Router();

// STEP 2: Documentation - using bundled spec from swagger.js
router.use("/v1/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// STEP 3: Health checks — /health/live (liveness, no dependency checks)
// and /health/ready (readiness, checks Postgres/MongoDB/Redis).
router.use("/health", healthRouter);

// STEP 4: Backward-compatible alias — old plain /health now behaves
// like /health/live, so any existing Docker healthcheck or monitor
// pointed at the old path keeps working without changes.
router.get("/health", (req, res) => {
  res.json({ status: "OK", message: "API is running" });
});
 // STEP 5: Auth routes — /auth/new for user registration.
router.use("/auth", authRouter);
router.use("/user", userRouter);

export default router;
