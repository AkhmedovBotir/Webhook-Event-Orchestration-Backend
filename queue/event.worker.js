const mongoose = require('mongoose');
const WebhookEvent = require('../modules/webhook/webhook.model');
const handlePaymentEvent = require('../modules/integrations/payment.handler');
const handleCrmEvent = require('../modules/integrations/crm.handler');
const logger = require('../utils/logger');
const env = require('../config/env');
const retryUtils = require('../utils/retry');
const connectDB = require('../config/db');
const queueService = require('../utils/queue');
const getRedisClient = require('../config/redis');

class EventWorker {
    constructor() {
        this.isActive = true;
    }

    async start() {
        await connectDB();
        getRedisClient();

        logger.info('Event Worker started with Redis Queue...');

        this.startDelayedProcessor();
        this.processQueue();
    }

    startDelayedProcessor() {
        setInterval(async () => {
            await queueService.processDelayed();
        }, 1000);
    }

    async processQueue() {
        while (this.isActive) {
            try {
                const eventId = await queueService.pop(2);

                if (eventId) {
                    await this.processEventById(eventId);
                }
            } catch (error) {
                logger.error('[Worker] Error in main loop:', error);
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
    }

    async processEventById(eventId) {
        let event;
        try {
            event = await WebhookEvent.findById(eventId);

            if (!event) {
                logger.warn(`[Worker] Event ${eventId} not found in DB but was in queue.`);
                return;
            }

            event.status = 'processing';
            await event.save();

            await this.handleEventLogic(event);

            event.status = 'success';
            event.errorMessage = null;
            await event.save();
            logger.info(`[Worker] Event processed successfully: ${event._id}`);

        } catch (error) {
            logger.error(`[Worker] Processing failed for ${eventId}: ${error.message}`);

            if (event) {
                await this.handleFailure(event, error);
            }
        }
    }

    async handleEventLogic(event) {
        switch (event.source) {
            case 'payment-service':
                await handlePaymentEvent(event);
                break;
            case 'crm-service':
                await handleCrmEvent(event);
                break;
            default:
                if (event.eventType.startsWith('payment.')) {
                    await handlePaymentEvent(event);
                } else if (event.eventType.startsWith('lead.')) {
                    await handleCrmEvent(event);
                } else {
                    throw new Error(`No handler found for source: ${event.source}, type: ${event.eventType}`);
                }
        }
    }

    async handleFailure(event, error) {
        event.status = 'failed';
        event.retryCount += 1;
        event.errorMessage = error.message;
        await event.save();

        if (retryUtils.shouldRetry(event.retryCount)) {
            const delay = env.RETRY_DELAY_MS;
            logger.info(`[Worker] Queuing retry for ${event._id} in ${delay}ms (Attempt ${event.retryCount})`);
            await queueService.enqueueDelayed(event._id.toString(), delay);
        } else {
            logger.warn(`[Worker] Max retries reached for event ${event._id}. Moving to DLQ.`);
            await queueService.moveToDLQ(event._id.toString());
        }
    }
}

if (require.main === module) {
    const worker = new EventWorker();
    worker.start();
}

module.exports = EventWorker;
