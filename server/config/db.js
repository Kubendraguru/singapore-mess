import mongoose from "mongoose";

let isConnected = false;

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI is missing in environment configuration.");
  }
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set("strictQuery", true);
  mongoose.set("bufferTimeoutMS", 5000);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
    socketTimeoutMS: 15000,
  });

  isConnected = true;
  console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
  return mongoose.connection;
}
