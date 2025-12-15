const getRedisClient = require('../config/redis');
const logger = require('./logger');

const QUEUES = {
    MAIN: 'event:queue',
    DELAYED: 'event:delayed',
    DLQ: 'event:dlq'
};

class QueueService {
    constructor() {
        this.redis = getRedisClient();
    }

    async enqueue(eventId) {
        try {
            await this.redis.lpush(QUEUES.MAIN, eventId);
            logger.info(`[Queue] Enqueued event ${eventId} to ${QUEUES.MAIN}`);
        } catch (error) {
            logger.error(`[Queue] Failed to enqueue event ${eventId}`, error);
            throw error;
        }
    }

    async enqueueDelayed(eventId, delayMs) {
        try {
            const processAt = Date.now() + delayMs;
            await this.redis.zadd(QUEUES.DELAYED, processAt, eventId);
            logger.info(`[Queue] Scheduled event ${eventId} for retry at ${new Date(processAt).toISOString()}`);
        } catch (error) {
            logger.error(`[Queue] Failed to schedule delayed event ${eventId}`, error);
            throw error;
        }
    }

    async moveToDLQ(eventId) {
        try {
            await this.redis.lpush(QUEUES.DLQ, eventId);
            logger.error(`[Queue] Moved event ${eventId} to DLQ`);
        } catch (error) {
            logger.error(`[Queue] Failed to move event ${eventId} to DLQ`, error);
            throw error;
        }
    }

    async pop(timeoutSeconds = 0) {
        try {
            const result = await this.redis.brpop(QUEUES.MAIN, timeoutSeconds);
            return result ? result[1] : null;
        } catch (error) {
            logger.error('[Queue] Error popping from queue', error);
            return null;
        }
    }

    async processDelayed() {
        try {
            const now = Date.now();
            const items = await this.redis.zrangebyscore(QUEUES.DELAYED, 0, now, 'LIMIT', 0, 10);

            if (items.length > 0) {
                for (const eventId of items) {
                    const removed = await this.redis.zrem(QUEUES.DELAYED, eventId);
                    if (removed > 0) {
                        await this.enqueue(eventId);
                        logger.info(`[Queue] Moved delayed event ${eventId} to main queue`);
                    }
                }
            }
        } catch (error) {
            logger.error('[Queue] Error processing delayed events', error);
        }
    }
}

module.exports = new QueueService();
