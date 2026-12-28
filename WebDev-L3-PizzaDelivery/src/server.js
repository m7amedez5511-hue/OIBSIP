import mongoose from "mongoose";
import app from "./app/app.js";
import connectMongoDB from "./config/database.js";
import { env } from "./config/env.js";
import { logger } from "./utils/logger.js";
import dns from "node:dns";
// Set DNS servers for development environment to avoid DNS resolution issues
if (process.env.NODE_ENV === "development") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}
const PORT = env.PORT;
let server;
let shuttingDown = false;

const shutdown = async (signal) => {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info(`[api] Received ${signal}; shutting down.`);

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  if (mongoose.connection.readyState !== 0) {
    try {
      await mongoose.disconnect();
    } catch (error) {
      logger.error(`[api] MongoDB disconnect error: ${error.message}`);
    }
  }

  logger.info("[api] Shutdown complete.");
  process.exit(0);
};

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));

const startServer = async () => {
  try {
    await connectMongoDB();
    server = app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
      logger.info(`Docs available at http://localhost:${PORT}/api/v1/docs`);
    });
  } catch (error) {
    logger.error(`Server startup failed: ${error.message}`);
    process.exit(1);
  }
};

startServer();
