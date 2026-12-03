const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const {
  rateLimit,
} = require("express-rate-limit");

const mongoose = require("mongoose");

const shipmentRoutes = require(
  "./routes/shipmentRoutes"
);

const addressRoutes = require(
  "./routes/addressRoutes"
);

const dashboardRoutes = require(
  "./routes/dashboardRoutes"
);

const shippingInsightsRoutes = require(
  "./routes/shippingInsightsRoutes"
);

const demoAccessRoutes = require(
  "./routes/demoAccessRoutes"
);

const constants = require(
  "./utils/constants"
);

const {
  requireDemoAccess,
} = require("./middleware/demoAccess");

const {
  notFound,
  errorHandler,
} = require("./middleware/errorMiddleware");

const app = express();

const production =
  process.env.NODE_ENV === "production";

// Render places the service behind a proxy.
if (process.env.RENDER === "true") {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");

const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173"
)
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (
      !origin ||
      allowedOrigins.includes(origin)
    ) {
      return callback(null, true);
    }

    const error = new Error(
      "Origin is not permitted."
    );

    error.statusCode = 403;

    return callback(error);
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],

  credentials: false,

  optionsSuccessStatus: 204,
};

app.use(helmet());

app.use(cors(corsOptions));

app.use(
  express.json({
    limit: "100kb",
  })
);

app.use(
  express.urlencoded({
    extended: false,
    limit: "100kb",
  })
);

if (production) {
  // Avoid logging query strings, tokens or customer input.
  app.use(
    morgan(
      ":method :status :response-time ms"
    )
  );
} else {
  app.use(morgan("dev"));
}

// Public application information.

app.get("/", (req, res) => {
  res.json({
    success: true,
    name: "ParcelFlow API",
    version: "1.0.0",
    message: "ParcelFlow backend is running.",
  });
});

app.get("/api/health", (req, res) => {
  const connected =
    mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,

    application: "ParcelFlow",

    status:
      connected
        ? "healthy"
        : "unavailable",

    database:
      connected
        ? "connected"
        : "disconnected",

    environment:
      process.env.NODE_ENV ||
      "development",

    timestamp:
      new Date().toISOString(),
  });
});

// General API rate limit.

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 500,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many API requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// Restrict unsuccessful verification requests.

const accessLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 10,

  skipSuccessfulRequests: true,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many access attempts. Please try again later.",
  },
});

app.use(
  "/api/access",
  accessLimiter,
  demoAccessRoutes
);

// Protect all remaining application API routes.

app.use("/api", requireDemoAccess);

app.get("/api/constants", (req, res) => {
  res.json({
    success: true,
    data: constants,
  });
});

app.use(
  "/api/shipments",
  shipmentRoutes
);

app.use(
  "/api/addresses",
  addressRoutes
);

app.use(
  "/api/dashboard",
  dashboardRoutes
);

app.use(
  "/api/shipping-insights",
  shippingInsightsRoutes
);

// Error handling must be registered last.

app.use(notFound);

app.use(errorHandler);

module.exports = app;