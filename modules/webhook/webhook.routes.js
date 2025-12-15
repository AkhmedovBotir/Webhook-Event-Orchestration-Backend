const express = require('express');
const router = express.Router();
const webhookController = require('./webhook.controller');

router.post('/:source', webhookController.receiveWebhook);

module.exports = router;
