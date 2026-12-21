import mongoose from "mongoose";
import { logger } from "../utils/logger.js";

/**
 * MongoDB Connection Utility
 * Uses Mongoose to connect to the configured MONGODB_URI
 */
const connectMongoDB = async () => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    throw new Error("MONGODB_URI is required to connect to MongoDB.");
  }

  try {
    const { connection } = await mongoose.connect(mongoURI, {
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
