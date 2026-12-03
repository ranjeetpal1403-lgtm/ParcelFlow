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

- Phase 0: Environment preparation — completed
- Phase 1: Backend and MongoDB — completed
- Phase 2: Frontend and dashboard — completed
- Phase 3: Shipment booking — completed
- Phase 4: Advanced parcel tracking — completed
- Phase 5: Delivery operations — completed
- Phase 6: AI shipping insights — upcoming
- Phase 7: Final testing and submission — upcoming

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

## Shipment Booking Module

ParcelFlow provides a three-step shipment booking workflow.

### Step 1 — Addresses

- Sender and receiver details
- Saved address selection
- Indian state and PIN code validation
- Pickup and destination information

### Step 2 — Parcel Configuration

- Parcel type and size selection
- Actual weight and dimensions
- Volumetric weight calculation
- Standard, Express and Priority delivery
- Dynamic backend shipping estimates
- Special delivery instructions

### Step 3 — Review and Confirmation

- Complete shipment review
- Final server-calculated charges
- Unique tracking number generation
- MongoDB shipment persistence
- Booking confirmation
- Direct parcel tracking

### Pricing Model

The sample pricing engine considers:

- Shipping zone
- Chargeable weight
- Parcel size
- Fragile handling
- Delivery service multiplier

Chargeable weight is the greater of actual
weight and volumetric weight.

Volumetric weight = Length × Width × Height / 5000

### Draft Persistence

Non-sensitive parcel preferences are saved
using browser localStorage.

Personal contact information and full addresses
are excluded from persistent browser drafts.

## Advanced Parcel Tracking

ParcelFlow provides an interactive shipment
tracking interface connected to MongoDB.

### Tracking Features

- Tracking number search
- Shareable tracking links
- Copy tracking number
- Shipment status overview
- Origin and destination information
- Latest recorded shipment location
- Six-stage delivery progress visualization
- Completed and pending delivery checkpoints
- Chronological tracking history
- Original and revised delivery estimates
- Actual delivery date
- Delivery exception monitoring
- Cancelled shipment handling
- Manual and automatic status refreshing
- Recent tracking searches using localStorage

### Shipment Lifecycle

Booked
→ Picked Up
→ Sorting
→ In Transit
→ Out for Delivery
→ Delivered

Delayed shipments may resume from their
previous normal delivery stage.

Cancelled and delivered shipments are
treated as terminal states.

### Tracking Demonstration

The tracking page uses simulated logistics
checkpoints stored persistently in MongoDB.

Milestone progress represents the shipment's
delivery stage, not physical distance or
real-time GPS location.

Public tracking responses exclude complete
sender and receiver contact information.

## Delivery Operations

ParcelFlow provides an operational workspace
for managing the complete shipment lifecycle.

### Shipment Management

- Search shipments by tracking number,
  customer information or route
- Filter shipments by status and service
- Sort shipments by booking date or charge
- Paginated shipment directory
- Complete sender and receiver information
- Parcel configuration and pricing details
- Direct parcel tracking links

### Delivery Workflow

- Update shipment status
- Record pickup and sorting checkpoints
- Simulate transportation and final delivery
- Record delivery delays and exception reasons
- Revise estimated delivery dates
- Resolve delivery exceptions
- Cancel eligible shipments
- Update delivery instructions

Status transitions are validated by the backend.

### Address Book

- Create reusable addresses
- Search saved addresses
- Edit customer contact information
- Delete saved addresses
- Set a default saved address
- Reuse addresses during shipment booking

### Delivery Exceptions

Delayed and overdue shipments are identified
and presented in a dedicated management view.

Historical tracking events remain available
after resolving an active delivery exception.

### Persistence

Shipment updates, tracking events and saved
addresses are stored in MongoDB.

Non-sensitive interface preferences are stored
using browser localStorage.

### Demonstration Scope

Delivery events and shipping charges are
simulated for academic demonstration.

The application does not provide live GPS
tracking or commercial courier integration.

## AI Shipping Insights

ParcelFlow includes an explainable logistics
intelligence module that analyses historical
shipment records stored in MongoDB.

### Core Analytics

1. Frequently used shipping routes
2. Preferred delivery options
3. Shipment volume patterns
4. Delivery status trends
5. Estimated delivery time patterns

### Intelligence Features

- Rule-based operational recommendations
- Recurring route delay detection
- Customer delivery service preferences
- Booking activity analysis
- Overdue shipment identification
- Historical delay analysis
- On-time delivery performance
- Original versus actual delivery duration
- Date range filtering
- CSV analytics export
- Responsive data visualisations

### Intelligence Architecture

MongoDB shipment records
        |
Backend statistical analytics
        |
Rule-based recommendation engine
        |
Express REST API
        |
React and Recharts dashboard

### Analytics API

GET /api/shipping-insights?range=all

Supported date ranges:

- 7
- 30
- 90
- 365
- all

Date ranges select shipments based on
booking dates in Asia/Kolkata timezone.

### Intelligence Methodology

The intelligence module uses deterministic
analytical rules and historical statistics.

It does not require an external AI API
or a trained machine-learning model.

Recommendations describe observed patterns
rather than guaranteed future outcomes.

On-time delivery is calculated against
the original estimated delivery timestamp.

Historical delay metrics retain delay
events even after successful recovery.

### Automated Analytics Tests

Navigate to the server directory:

npm run test:analytics

The tests verify statistical calculations,
date filtering, exception classification,
empty data handling and recommendation rules.