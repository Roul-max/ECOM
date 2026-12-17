import Redis from 'ioredis';
import logger from '../utils/logger';

interface RedisClient {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string, ...args: any[]) => Promise<any>;
  del: (key: string) => Promise<any>;
  quit?: () => Promise<any>;
}

let redis: RedisClient;

if (process.env.REDIS_ENABLED === 'true') {
  const client = new Redis(process.env.REDIS_URL as string);
  client.on('connect', () => logger.info('Redis connected'));
  client.on('error', (err) => logger.error('Redis error', { err }));
  redis = client;
} else {
  logger.warn('Redis disabled — using no-op client');
  redis = {
    get: async () => null,
    set: async () => null,
    del: async () => null,
  };
}

export default redis;
