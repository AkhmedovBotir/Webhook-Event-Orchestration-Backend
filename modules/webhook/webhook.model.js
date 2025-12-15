const mongoose = require('mongoose');

const webhookSchema = new mongoose.Schema({
    source: {
        type: String,
        required: true,
        index: true
    },
    eventType: {
        type: String,
        required: true
    },
    payload: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'success', 'failed'],
        default: 'pending',
        index: true
    },
    retryCount: {
        type: Number,
        default: 0
    },
    idempotencyKey: {
        type: String,
        unique: true, // Ensures database-level uniqueness
        required: true,
        index: true
    },
    errorMessage: {
        type: String
    }
}, {
    timestamps: true // Adds createdAt and updatedAt automatically
});

// Compound index for optimizing worker queries (pending items sorted by creation)
webhookSchema.index({ status: 1, createdAt: 1 });

const WebhookEvent = mongoose.model('WebhookEvent', webhookSchema);

module.exports = WebhookEvent;
