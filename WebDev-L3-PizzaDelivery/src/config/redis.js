import "dotenv/config";
import Redis from "ioredis";

const redisUrl = new URL(process.env.REDIS_URL || "redis://127.0.0.1:6379");

// Used by BullMQ and the general client
export const redisConnectionConfig = {
  host: redisUrl.hostname,
  port: Number(redisUrl.port) || 6379,
  username: redisUrl.username || undefined,
  password: decodeURIComponent(redisUrl.password) || undefined,
  ...(redisUrl.protocol === "rediss:" && { tls: {} }),
};

export const redisClient = new Redis({
  ...redisConnectionConfig,
  enableOfflineQueue: false,
});

redisClient.on("error", (err) => {
  console.error("[Redis] connection error:", err.message);
});