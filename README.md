# SMS Retry Scheduler

A resilient SMS retry scheduler with a NestJS backend and Next.js 16 frontend.
Designed for correctness, concurrency, and user experience.

## Architecture

- **Backend**: NestJS (Node.js)
  - **SmsService**: Core logic for message processing and retry scheduling.
  - **FilePersistenceService**: Persistent storage using local file system.
  - **EventsGateway**: WebSocket gateway for real-time updates.
- **Frontend**: Next.js 16 (React)
  - **Dashboard**: Real-time metrics and activity feed.
  - **Tailwind CSS**: Modern styling.
- **Infrastructure**: Docker & Docker Compose.

## Features

- **Retry Strategy**: 0s, 0.5s, 2s, 4s, 8s, 16s. Max 6 attempts.
- **Persistence**: Messages are stored as JSON files on disk, split by status (Incoming/Success/Failed).
- **Concurrency**: Tolerates concurrent `newMessage` and `wakeup` calls.
- **Real-Time**: WebSockets push status updates to the UI instantly.
- **Modern UI**: Clean dashboard with metrics, timelines, and configuration.

## Setup & Running

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local dev)

### Docker (Recommended)
Run the entire stack:
```bash
docker-compose up --build
```
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend: [http://localhost:3001](http://localhost:3001)

### Local Development
1. **Backend**:
   ```bash
   cd backend
   npm install
   npm run start:dev
   ```
2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Configuration

Modify `docker-compose.yml` or use the Configuration Page in the UI to change storage paths.
Default paths:
- `./data/incoming`
- `./data/success`
- `./data/failed`

## internal Details

### Data Structures & Algorithms
- **Active Set**: In-memory `Map` for O(1) access to active PENDING/PROCESSING messages.
- **Persistence**: File-system based. JSON files named by UUID.
- **Scheduling**: 500ms tick loop (`wakeup`). Iterates active set (O(N)) to find due items.
  - *Trade-off*: O(N) is acceptable for typical queue sizes (<10k). for high scale, a Priority Queue or Timer Wheel would be O(1) or O(log N).

### Concurrency
- **Single-threaded Event Loop**: Node.js ensures atomic execution of `newMessage` vs `wakeup` logic within a tick.
- **State Guard**: Messages have `status` checks to prevent double-processing (e.g., locking processing state).

## API Documentation

### Messages
- `POST /messages`: `{ "content": "..." }`
- `POST /messages/bulk`: `{ "content": "...", "count": 10 }`
- `GET /messages`: List all (optional ?status=)
- `GET /messages/:id`: Get detail

### Control
- `POST /control/start`: Start scheduler
- `POST /control/stop`: Stop scheduler
- `GET /control/status`: Get running state

### Config
- `GET /config`: Get paths
- `PUT /config`: Update paths