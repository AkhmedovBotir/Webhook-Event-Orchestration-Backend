const logger = require('../../utils/logger');

const handlePaymentEvent = async (event) => {
    logger.info(`[Payment Handler] Processing event: ${event.eventType} for ID: ${event._id}`);

    const { payload } = event;

    switch (event.eventType) {
        case 'payment.created':
            if (!payload.amount || !payload.currency) {
                throw new Error('Invalid payment payload: amount and currency required');
            }
            logger.info(`[Payment Handler] Payment created for amount: ${payload.amount} ${payload.currency}`);
            break;

        case 'payment.failed':
            logger.warn(`[Payment Handler] Processing failed payment: ${payload.reason || 'Unknown reason'}`);
            break;

        default:
            throw new Error(`Unsupported payment event type: ${event.eventType}`);
    }

    await new Promise(resolve => setTimeout(resolve, 500));
};

module.exports = handlePaymentEvent;
