require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("./config/db");

const app = require("./app");

const Shipment = require("./models/Shipment");

const PORT = Number(
  process.env.PORT || 5000
);

const HOST =
  process.env.HOST ||
  (
    process.env.NODE_ENV === "production"
      ? "0.0.0.0"
      : "127.0.0.1"
  );

let server;
let shuttingDown = false;

function validateEnvironment() {
  if (!process.env.MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is required."
    );
  }

  if (
    process.env.NODE_ENV === "production" ||
    process.env.DEMO_ACCESS_ENABLED === "true"
  ) {
    if (
      !process.env.DEMO_ACCESS_KEY ||
      process.env.DEMO_ACCESS_KEY.length < 24
    ) {
      throw new Error(
        "DEMO_ACCESS_KEY must contain at least 24 characters."
      );
    }
  }

  if (
    process.env.NODE_ENV === "production" &&
    !process.env.CLIENT_URL
  ) {
    throw new Error(
      "CLIENT_URL is required in production."
    );
  }

  if (
    !Number.isInteger(PORT) ||
    PORT < 1 ||
    PORT > 65535
  ) {
    throw new Error("Invalid server port.");
  }
}

async function startServer() {
  try {
    validateEnvironment();

    await connectDB();

    await Shipment.init();

    server = app.listen(
      PORT,
      HOST,
      () => {
        console.log(
          "-----------------------------------------"
        );

        console.log(
          "ParcelFlow backend started successfully"
        );

        console.log(
          `Server: http://${HOST}:${PORT}`
        );

        console.log(
          `Environment: ${
            process.env.NODE_ENV ||
            "development"
          }`
        );

        console.log(
          "-----------------------------------------"
        );
      }
    );

    server.on("error", (error) => {
      console.error(
        "HTTP server error:",
        error.message
      );

      process.exit(1);
    });
  } catch (error) {
    console.error(
      "Application startup failed:",
      error.message
    );

    process.exit(1);
  }
}

async function shutdown(signal) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  console.log(
    `${signal} received. Shutting down...`
  );

  const timeout = setTimeout(() => {
    process.exit(1);
  }, 10000);

  timeout.unref();

  try {
    if (server) {
      await new Promise(
        (resolve, reject) => {
          server.close((error) => {
            if (error) {
              reject(error);
            } else {
              resolve();
            }
          });
        }
      );
    }

    await mongoose.connection.close();

    clearTimeout(timeout);

    console.log(
      "MongoDB connection closed."
    );

    process.exit(0);
  } catch (error) {
    console.error(
      "Shutdown failed:",
      error.message
    );

    process.exit(1);
  }
}

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

startServer();