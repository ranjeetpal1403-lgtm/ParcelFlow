const express = require("express");
const mongoose = require("mongoose");

const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const shipmentRoutes = require(
  "./routes/shipmentRoutes"
);

const addressRoutes = require(
  "./routes/addressRoutes"
);

const dashboardRoutes = require(
  "./routes/dashboardRoutes"
);

const {
  notFound,
  errorHandler,
} = require("./middleware/errorMiddleware");

const constants = require("./utils/constants");
const shippingInsightsRoutes = require("./routes/shippingInsightsRoutes");
const app = express();

app.disable("x-powered-by");

// Security middleware
app.use(helmet());

// CORS configuration
const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: allowedOrigins,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// Request body parsing
app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

// Request logging
app.use(
  morgan(
    process.env.NODE_ENV === "production"
      ? "combined"
      : "dev"
  )
);

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    success: true,
    name: "ParcelFlow API",
    version: "1.0.0",
    message:
      "Courier and Parcel Tracking Management System",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  const connected =
    mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,
    application: "ParcelFlow",
    status: connected
      ? "healthy"
      : "unavailable",
    database: connected
      ? "connected"
      : "disconnected",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// Application constants
app.get("/api/constants", (req, res) => {
  res.json({
    success: true,
    data: constants,
  });
});

// API routes
app.use(
  "/api/shipments",
  shipmentRoutes
);

app.use(
  "/api/addresses",
  addressRoutes
);
app.use("/api/shipping-insights", shippingInsightsRoutes);

app.use(
  "/api/dashboard",
  dashboardRoutes
);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

module.exports = app;