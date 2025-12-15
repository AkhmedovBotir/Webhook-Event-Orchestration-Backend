const webhookService = require('./webhook.service');
const logger = require('../../utils/logger');
const idempotency = require('../../utils/idempotency');

const receiveWebhook = async (req, res, next) => {
    try {
        const { source } = req.params;
        const { eventType, payload } = req.body;
        const idempotencyKey = req.headers['idempotency-key'];

        if (!source || !eventType || !payload) {
            return res.status(400).json({ success: false, message: 'Missing required fields: source, eventType, or payload' });
        }

        if (!idempotency.validateKey(idempotencyKey)) {
            return res.status(400).json({ success: false, message: 'Missing or invalid Idempotency-Key header' });
        }

        const startProcessing = Date.now();

        const { event, isDuplicate } = await webhookService.createWebhookEvent({
            source,
            eventType,
            payload,
            idempotencyKey,
            status: 'pending'
        });

        if (isDuplicate) {
            return res.status(200).json({
                success: true,
                message: 'Event already received (Idempotent)',
                eventId: event._id,
                status: event.status
            });
        }

        logger.info(`Webhook received from ${source}: ${event._id}`);

        res.status(202).json({
            success: true,
            message: 'Webhook accepted for processing',
            eventId: event._id,
            status: 'pending'
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    receiveWebhook
};
