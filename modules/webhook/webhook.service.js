const WebhookEvent = require('./webhook.model');
const logger = require('../../utils/logger');
const queueService = require('../../utils/queue');

const createWebhookEvent = async (data) => {
    try {
        const existingEvent = await WebhookEvent.findOne({ idempotencyKey: data.idempotencyKey });

        if (existingEvent) {
            logger.info(`Idempotency check: Event already exists ${data.idempotencyKey}`);
            return { event: existingEvent, isDuplicate: true };
        }

        const newEvent = new WebhookEvent(data);
        await newEvent.save();

        await queueService.enqueue(newEvent._id.toString());

        return { event: newEvent, isDuplicate: false };
    } catch (error) {
        logger.error('Error creating webhook event', error);
        throw error;
    }
};

module.exports = {
    createWebhookEvent
};
