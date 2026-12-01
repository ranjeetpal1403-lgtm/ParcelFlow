const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing from environment variables");
  }

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log("-----------------------------------------");
  console.log("MongoDB connected successfully");
  console.log(`Host: ${connection.connection.host}`);
  console.log(`Database: ${connection.connection.name}`);
  console.log("-----------------------------------------");

  return connection;
};

module.exports = connectDB;