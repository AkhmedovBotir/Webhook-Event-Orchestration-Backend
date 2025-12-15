const logger = require('../../utils/logger');

const handleCrmEvent = async (event) => {
    logger.info(`[CRM Handler] Processing event: ${event.eventType} for ID: ${event._id}`);

    const { payload } = event;

    switch (event.eventType) {
        case 'lead.created':
            if (!payload.email) {
                throw new Error('Invalid CRM payload: email required');
            }
            logger.info(`[CRM Handler] New lead created: ${payload.email}`);
            break;

        case 'lead.updated':
            logger.info(`[CRM Handler] Lead updated: ${payload.id}`);
            break;

        default:
            throw new Error(`Unsupported CRM event type: ${event.eventType}`);
    }

    await new Promise(resolve => setTimeout(resolve, 500));
};

module.exports = handleCrmEvent;
