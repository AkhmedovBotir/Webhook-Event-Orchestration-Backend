const EventModel = require('./event.model');
const queueService = require('../../utils/queue');
const env = require('../../config/env');

const getAllEvents = async (query = {}) => {
    const { limit = 10, page = 1, status } = query;
    const filter = {};
    if (status) filter.status = status;

    return await EventModel.find(filter)
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();
};

const getEventById = async (id) => {
    return await EventModel.findById(id);
};

const retryEvent = async (id) => {
    const event = await EventModel.findById(id);
    if (!event) throw new Error('Event not found');

    if (event.status !== 'failed') {
        throw new Error(`Cannot retry event with status: ${event.status}. Only failed events can be retried.`);
    }

    event.status = 'pending';
    event.errorMessage = null;
    event.retryCount = 0;

    await event.save();

    await queueService.enqueue(event._id.toString());

    return event;
};

module.exports = {
    getAllEvents,
    getEventById,
    retryEvent
};
