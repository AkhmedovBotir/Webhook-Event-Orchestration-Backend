const env = require('../config/env');

const shouldRetry = (currentAttempts) => {
    return currentAttempts < env.MAX_RETRY_COUNT;
};

const getNextRetryTime = (attempts) => {
    const delay = env.RETRY_DELAY_MS;
    return new Date(Date.now() + delay);
};

module.exports = {
    shouldRetry,
    getNextRetryTime
};
