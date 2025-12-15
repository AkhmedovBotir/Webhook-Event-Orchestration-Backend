const express = require('express');
const router = express.Router();
const eventController = require('./event.controller');

router.get('/', eventController.getEvents);
router.get('/:id', eventController.getEvent);
router.post('/:id/retry', eventController.retryEvent);

module.exports = router;
