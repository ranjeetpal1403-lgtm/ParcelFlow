require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("./config/db");
const app = require("./app");

const Shipment = require("./models/Shipment");

const PORT = Number(
  process.env.PORT || 5000
);

let server;

const startServer = async () => {
  try {
    await connectDB();

    // Ensure the tracking-number index exists.
    await Shipment.init();

    server = app.listen(
      PORT,
      "127.0.0.1",
      () => {
        console.log("");
        console.log(
          "========================================="
        );
        console.log("ParcelFlow Backend");
        console.log(
          "========================================="
        );
        console.log(
          `Server: http://localhost:${PORT}`
        );
        console.log(
          `Health: http://localhost:${PORT}/api/health`
        );
        console.log(
          `Environment: ${process.env.NODE_ENV}`
        );
        console.log(
          "========================================="
        );
      }
    );

    server.on("error", async (error) => {
      console.error(
        "Server error:",
        error.message
      );

      await mongoose.disconnect();
      process.exit(1);
    });
  } catch (error) {
    console.error(
      "Application startup failed:",
      error.message
    );

    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
};

const shutdown = async () => {
  console.log("\nShutting down ParcelFlow...");

  if (server) {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  } else {
    await mongoose.disconnect();
    process.exit(0);
  }
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer();