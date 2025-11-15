import mongoose from "mongoose";

const MONGO_URI = process.env.MONGODB_URL as string;

export default async function connectDB() {
  return await mongoose
    .connect(MONGO_URI)
    .then(() => {
      console.log("Connected to MongoDB");
    })
    .catch((err) => {
      console.log("Failed to connect to MongoDB" + err);
    });
};