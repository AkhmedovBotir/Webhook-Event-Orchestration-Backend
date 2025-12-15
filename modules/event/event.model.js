const WebhookEvent = require('../webhook/webhook.model');

// Using the same model as Webhook since they represent the same entity in this architecture.
// This file serves as the Model export for the Event module, keeping separation of concerns logical
// even if they point to the same DB collection.

module.exports = WebhookEvent;
