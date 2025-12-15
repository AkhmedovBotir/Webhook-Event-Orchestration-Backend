const Redis = require('ioredis');
const env = require('./env');
const logger = require('../utils/logger');

let redisClient = null;

const getRedisClient = () => {
    if (!redisClient) {
        redisClient = new Redis(env.REDIS_URI, {
            maxRetriesPerRequest: null,
            enableReadyCheck: true,
            retryStrategy(times) {
                const delay = Math.min(times * 50, 2000);
                return delay;
            }
        });

        redisClient.on('connect', () => {
            logger.info('Redis Connected Successfully');
        });

        redisClient.on('error', (err) => {
            logger.error('Redis Connection Error:', err);
        });
    }
    return redisClient;
};

module.exports = getRedisClient;
