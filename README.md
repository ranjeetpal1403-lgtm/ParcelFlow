# ParcelFlow

### Intelligent Courier & Parcel Tracking Management System

ParcelFlow is a full-stack MERN application designed to simplify courier shipment booking, parcel tracking, delivery operations and data-driven logistics management.

## Academic Project

- Project Number: 36
- Technology: MERN Stack
- Frontend: React.js
- Backend: Node.js and Express.js
- Database: MongoDB

## Main Modules

1. Courier Dashboard
2. Shipment Booking
3. Parcel Tracking
4. Delivery Operations
5. AI Shipping Insights

## Features

- Dynamic shipping charge estimation
- Unique tracking number generation
- Persistent shipment management
- Simulated parcel tracking lifecycle
- Delivery exception management
- Delivery instructions
- Saved address book
- Shipment searching and filtering
- Dashboard analytics
- Rule-based logistics intelligence (planned)

## Backend Technology

- Node.js
- Express.js
- MongoDB
- Mongoose
- Express Validator
- Helmet
- CORS

## Local Backend Setup

1. Install Node.js and MongoDB Community Server.
2. Start the MongoDB service.
3. Navigate to the server directory.
4. Run `npm install`.
5. Copy `.env.example` to `.env`.
6. Run `npm run seed` to create sample shipment data.
7. Run `npm run dev` to start the backend.

Default server URL: http://localhost:5000

Health endpoint: http://localhost:5000/api/health

## Project Status

- Phase 0: Project initialization — completed
- Phase 1: Backend and MongoDB — completed
- Phase 2: Frontend foundation and dashboard — completed
- Phase 3: Shipment booking — upcoming
- Phase 4: Parcel tracking — upcoming
- Phase 5: Delivery operations — upcoming
- Phase 6: AI shipping insights — upcoming
- Phase 7: Testing and submission — upcoming

## Demonstration Notice

ParcelFlow uses simulated delivery checkpoints, sample shipping rates and fictional demonstration data. It does not integrate with commercial courier services or provide live GPS tracking. The current backend is intended for a local academic demonstration.

## Frontend Technology

- React.js
- Vite
- React Router
- Tailwind CSS
- Lucide React
- Recharts
- Axios
- React Hot Toast

## Local Frontend Setup

1. Start MongoDB.
2. Start the backend from the server directory
   using npm run dev.
3. Open a separate terminal.
4. Navigate to the client directory.
5. Run npm install.
6. Copy .env.example to .env.
7. Run npm run dev.

Frontend: http://localhost:5173

Backend: http://localhost:5000

## Frontend Features

- Responsive application layout
- Collapsible sidebar navigation
- Live shipment statistics
- Shipment activity charts
- Delivery status distribution
- Quick parcel tracking
- Recent tracking searches
- Shipping services
- Service-area information
- Delivery exception notices
- Backend connection monitoring
- Loading and error handling

## Available Demo Tracking Numbers

- PF-DEMO-1001: Delivered
- PF-DEMO-1002: Delayed
- PF-DEMO-1004: In Transit
- PF-DEMO-1008: Booked

## Frontend Build

Navigate to the client directory and run:

npm run lint
npm run build