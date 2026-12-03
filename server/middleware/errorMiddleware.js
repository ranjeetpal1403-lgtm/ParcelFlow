const AppError = require(
  "../utils/AppError"
);

function notFound(req, res, next) {
  next(
    new AppError(
      `API route not found: ${req.method} ${req.path}`,
      404
    )
  );
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode =
    Number(
      err.statusCode ||
      err.status ||
      500
    );

  let message =
    err.message ||
    "An unexpected error occurred.";

  let errors = err.errors;

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier.";
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed.";

    errors = Object.values(
      err.errors || {}
    ).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  if (err.code === 11000) {
    statusCode = 409;
    message =
      "A record with the same unique value already exists.";
  }

  if (err.name === "VersionError") {
    statusCode = 409;
    message =
      "The record has changed. Refresh and try again.";
  }

  if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request payload is too large.";
  }

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body.";
  }

  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  const production =
    process.env.NODE_ENV === "production";

  if (statusCode >= 500) {
    console.error(
      "Server request failed:",
      err.name,
      statusCode
    );
  }

  const response = {
    success: false,

    message:
      production && statusCode >= 500
        ? "An internal server error occurred."
        : message,
  };

  if (
    errors &&
    statusCode < 500
  ) {
    response.errors = errors;
  }

  if (!production) {
    response.stack = err.stack;
  }

  return res
    .status(statusCode)
    .json(response);
}

module.exports = {
  notFound,
  errorHandler,
};