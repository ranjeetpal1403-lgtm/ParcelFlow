require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("./config/db");

const app = require("./app");

const Shipment = require("./models/Shipment");

const PORT = process.env.PORT || 5000;

let server;

async function startServer() {
  try {
    await connectDB();

    await Shipment.init();

    server = app.listen(PORT, () => {
      console.log("-----------------------------------------");
      console.log("ParcelFlow backend started successfully");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`API: http://localhost:${PORT}/api`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log("-----------------------------------------");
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
  console.log(`\n${signal} received. Shutting down...`);

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    await mongoose.connection.close();

    console.log("MongoDB connection closed.");
    console.log("Server stopped successfully.");

    process.exit(0);
  } catch (error) {
    console.error("Shutdown error:", error.message);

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