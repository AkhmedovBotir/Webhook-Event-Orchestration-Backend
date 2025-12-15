# Webhook & Event Orchestration Platform

## Project Overview
This project is a scalable, production-ready backend system designed to ingest, process, and manage webhooks from external services. It features an event-driven architecture using **Redis** for queue management, robust retry mechanisms with a Dead Letter Queue (DLQ), and Idempotency keys to prevent duplicate processing.

## Tech Stack
- **Node.js**: Runtime environment.
- **Express.js**: Web framework.
- **MongoDB**: Primary persistent storage for event records.
- **Redis**: High-performance job queue (List + Sorted Set for delays).
- **Mongoose**: DOM/ORM for MongoDB.

## Architecture

![Architecture](https://via.placeholder.com/800x200?text=Webhook+Receiver+->+MongoDB+&+Redis+Queue+->+Worker+->+Integrations)

1. **Webhook Receiver**:
   - Validates payload.
   - Checks Idempotency.
   - Saves to **MongoDB**.
   - Pushes event ID to **Redis Queue** (`event:queue`).

2. **Event Worker**:
   - Consumes events from Redis (`BRPOP`).
   - Processes business logic (Payment/CRM simulation).
   - On **Success**: Updates MongoDB status to `success`.
   - On **Failure**:
     - Increments retry count.
     - If `< MAX_RETRIES`: Pushes to **Redis Delayed Queue** (`event:delayed`) via ZSET.
     - If `>= MAX_RETRIES`: Pushes to **Redis DLQ** (`event:dlq`) and marks as `failed` in DB.

## Folder Structure

```
/app.js                 # Express App configuration
/server.js              # Entry point
/package.json
/swagger.json           # API Documentation
/config                 # Database, Redis, and Env config
/modules
 ├── webhook            # Webhook Ingestion Logic
 ├── event              # Event Management/Read Logic
 └── integrations       # Specific Business Logic Handlers
/queue                  # Background Worker (Redis Consumer)
/utils                  # Shared utilities (logger, retry, idempotency, queue)
/middlewares            # Express middlewares
```

## API Endpoints

### Webhooks
- `POST /webhooks/:source`: Receive an incoming webhook.
  - Headers: `Idempotency-Key` (Required)
  - Body: `{ "eventType": "...", "payload": {...} }`

### Events
- `GET /events`: List processed events (supports pagination).
- `GET /events/:id`: Get details of a single event.
- `POST /events/:id/retry`: Manually retry a failed event (Re-queues to Redis).

### System
- `GET /health`: Server health check.
- `GET /api-docs`: Interactive Swagger documentation.

## Running Locally

1. **Prerequisites**: Node.js, MongoDB, and **Redis** installed and running.
2. **Setup**:
   ```bash
   npm install
   ```
3. **Environment**:
   Update `.env` with your Mongo and Redis credentials.
   ```
   MONGO_URI=mongodb://localhost:27017/webhook-orchestrator
   REDIS_URI=redis://localhost:6379
   ```
4. **Start Server**:
   ```bash
   npm start
   ```
5. **Start Worker**:
   ```bash
   npm run worker
   ```

## Example Payloads

**Payment Event**:
```json
POST /webhooks/payment-service
Header: Idempotency-Key: unique-key-123
{
  "eventType": "payment.created",
  "payload": {
    "amount": 500,
    "currency": "USD"
  }
}
```

## Dead Letter Queue (DLQ)
When an event fails `MAX_RETRY_COUNT` times (default 5), it is moved to the Redis list `event:dlq`. This allows developers to inspect completely failed events separately without clogging the main processing queue.
