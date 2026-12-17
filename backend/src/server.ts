import app from './app';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'node:dns';
import redis from './config/redis';
import logger from './utils/logger';

// Load environment variables
dotenv.config();

/**
 * Fix: MongoDB Atlas SRV DNS Resolution Issue
 */
dns.setServers(['1.1.1.1', '8.8.8.8']);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/luxemarket';

mongoose.set('strictQuery', true);

const startServer = async () => {
  try {

    await mongoose.connect(MONGO_URI, {
      maxPoolSize: 50,
      minPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    logger.info(`[MongoDB] Connected to ${mongoose.connection.host}`);

    const server = app.listen(PORT, () => {
      logger.info(`[Server] Running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });

    const shutdown = async (signal: string) => {
      logger.warn(`${signal} received. Closing connections...`);

      server.close(() => logger.info('HTTP Server closed.'));

      try {
        await mongoose.connection.close(false);
        logger.info('MongoDB connection closed.');

        if (typeof redis.quit === 'function') {
          await redis.quit();
          logger.info('Redis connection closed.');
        }

        process.exit(0);
      } catch (err) {
        logger.error('Error during shutdown', { err });
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    mongoose.connection.on('disconnected', () => {
      logger.warn('[MongoDB] Disconnected!');
    });

  } catch (error: any) {
    logger.error('MongoDB connection failed', { name: error.name, message: error.message });
    process.exit(1);
  }
};

startServer();
