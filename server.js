const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const logger = require('./utils/logger');

connectDB();

app.listen(env.PORT, () => {
    logger.info(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    logger.info(`Swagger docs available at http://localhost:${env.PORT}/api-docs`);
});

process.on('unhandledRejection', (err) => {
    logger.error('Unhandled Rejection! Shutting down...', err);
    process.exit(1);
});
