import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";
import { logger } from "./utils/logger";
import cron from "node-cron";
import OTP from "./models/otp.model";

/**
 * Start the server
 */
const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Schedule OTP cleanup every 10 minutes
    cron.schedule("*/10 * * * *", async () => {
      try {
        const result = await OTP.deleteMany({
          emailOtpExpires: { $lt: new Date() }
        });
        if (result.deletedCount > 0) {
          logger.info(`Cron: Cleaned up ${result.deletedCount} expired OTP(s).`);
        }
      } catch (error) {
        logger.error("Cron: OTP cleanup failed:", error);
      }
    });

    // Start Express server
    app.listen(env.PORT, () => {
      logger.info(`🚀 Server running on port ${env.PORT} (${env.NODE_ENV})`);
      logger.info(`📡 Health check: http://localhost:${env.PORT}/api/health`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

// Handle unhandled rejections
process.on("unhandledRejection", (reason: Error) => {
  logger.error("Unhandled Rejection:", reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on("uncaughtException", (error: Error) => {
  logger.error("Uncaught Exception:", error);
  process.exit(1);
});

startServer();
