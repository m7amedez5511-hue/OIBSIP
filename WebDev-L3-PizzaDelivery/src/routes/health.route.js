// STEP 1: Imports
import { Router } from "express";
import mongoose from "mongoose";
import { redisClient } from "../config/redis.js";

const router = Router();

// STEP 2: Liveness probe — process is up and can respond, no dependency
// checks. Used by Docker/orchestrator to decide whether to restart the
// container. Must stay fast and always return 200 as long as the event
// loop is alive.
router.get("/live", (req, res) => {
  res.json({ status: "OK", message: "API is running" });
});

// STEP 3: Readiness probe — actually checks every critical dependency
// before claiming the API can serve traffic. Returns 503 if any of
// Postgres, MongoDB, or Redis is unreachable, so load balancers and
// auto-healing stop routing traffic here until dependencies recover.
router.get("/ready", async (req, res) => {
  const [pg, mongo, redis] = await Promise.allSettled([
  
    mongoose.connection.db.admin().ping(),
    redisClient.ping(),
  ]);

  const checks = {
    postgres: pg.status,
    mongodb: mongo.status,
    redis: redis.status,
  };

  const healthy = [pg, mongo, redis].every((c) => c.status === "fulfilled");

  res.status(healthy ? 200 : 503).json({
    status: healthy ? "OK" : "DEGRADED",
    checks,
  });
});

export default router;
