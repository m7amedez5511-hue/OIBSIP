import mongoose from "mongoose";
import app from "./app.js";
import connectMongoDB from "./config/database.js";
import { logger } from "./utils/logger.js";

const PORT = process.env.PORT ?? 3000;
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
