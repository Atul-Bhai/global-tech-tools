import mongoose from "mongoose";

let listenersAttached = false;

export async function connectDB(
  uri = process.env.MONGO_URI || process.env.MONGODB_URI
) {
  if (!uri || typeof uri !== "string" || !uri.trim()) {
    throw new Error("Database connection URI is missing in environment configuration.");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!listenersAttached) {
    listenersAttached = true;

    mongoose.connection.on("disconnected", () => {
      console.warn("MongoDB disconnected.");
    });

    mongoose.connection.on("reconnected", () => {
      console.log("MongoDB reconnected.");
    });

    mongoose.connection.on("error", (err) => {
      console.error("MongoDB connection error:", err?.message || err);
    });
  }

  await mongoose.connect(uri.trim(), {
    autoIndex: process.env.NODE_ENV !== "production",
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
  });

  console.log("MongoDB connected.");
  return mongoose.connection;
}