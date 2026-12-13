import mongoose from "mongoose";

let isConnected = false;

export async function connectDB(mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI) {
  if (!mongoUri || !String(mongoUri).trim()) {
    throw new Error("Missing MongoDB connection string (MONGO_URI or MONGODB_URI).");
  }

  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(String(mongoUri).trim(), {
    autoIndex: true,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });

  isConnected = true;

  mongoose.connection.on("disconnected", () => {
    isConnected = false;
  });

  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err?.message || err);
  });

  return mongoose.connection;
}