const AppError = require("../utils/AppError");

const notFound = (req, res, next) => {
  next(
    new AppError(
      `API route not found: ${req.method} ${req.originalUrl}`,
      404
    )
  );
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode =
    err.statusCode ||
    err.status ||
    500;

  let message =
    err.message ||
    "Internal server error";

  if (err.name === "ValidationError") {
    statusCode = 400;

    message = Object.values(err.errors)
      .map((error) => error.message)
      .join(", ");
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier";
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this identifier already exists";
  }

  if (err.name === "VersionError") {
    statusCode = 409;
    message =
      "This shipment was updated by another request. Refresh and try again.";
  }

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body";
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  const response = {
    success: false,
    message:
      statusCode >= 500 &&
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : message,
  };

  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = {
  notFound,
  errorHandler,
};