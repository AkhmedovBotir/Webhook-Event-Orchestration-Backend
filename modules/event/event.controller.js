const eventService = require('./event.service');

const getEvents = async (req, res, next) => {
    try {
        const events = await eventService.getAllEvents(req.query);
        res.status(200).json({ success: true, count: events.length, data: events });
    } catch (error) {
        next(error);
    }
};

const getEvent = async (req, res, next) => {
    try {
        const event = await eventService.getEventById(req.params.id);
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        res.status(200).json({ success: true, data: event });
    } catch (error) {
        next(error);
    }
};

const retryEvent = async (req, res, next) => {
    try {
        const event = await eventService.retryEvent(req.params.id);
        res.status(200).json({ success: true, message: 'Event queued for retry', data: event });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = {
    getEvents,
    getEvent,
    retryEvent
};
