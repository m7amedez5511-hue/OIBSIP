import mongoose from "mongoose";
import { logger } from "../utils/logger.js";
import { env } from "./env.js";

/**
 * MongoDB Connection Utility
 * Uses Mongoose to connect to the configured MONGO_URI
 */
const connectMongoDB = async () => {
  try {
    const { connection } = await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
  
    logger.info(`MongoDB connected: ${connection.host}`);

    mongoose.connection.on("error", (err) => {
      logger.error(`MongoDB runtime error: ${err.message}`);
    });
  } catch (error) {
    throw new Error(`MongoDB connection failed: ${error.message}`, { cause: error });
  }
};

export default connectMongoDB;
