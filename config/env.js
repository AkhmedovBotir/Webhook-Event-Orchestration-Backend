require('dotenv').config();

const env = {
    PORT: process.env.PORT || 3000,
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/webhook-orchestrator',
    REDIS_URI: process.env.REDIS_URI || 'redis://localhost:6379',
    MAX_RETRY_COUNT: parseInt(process.env.MAX_RETRY_COUNT) || 5,
    RETRY_DELAY_MS: parseInt(process.env.RETRY_DELAY_MS) || 5000,
    WORKER_INTERVAL_MS: parseInt(process.env.WORKER_INTERVAL_MS) || 10000,
    NODE_ENV: process.env.NODE_ENV || 'development'
};

module.exports = env;
