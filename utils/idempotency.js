const crypto = require('crypto');

const validateKey = (key) => {
    return typeof key === 'string' && key.trim().length > 0;
};

const generateHash = (payload) => {
    return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
};

module.exports = {
    validateKey,
    generateHash
};
