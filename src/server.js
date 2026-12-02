import "dotenv/config";
import app from "./app.js";
import mongoose from "mongoose";

const port = Number(process.env.PORT) || 5000;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("MONGODB_URI is required. Add it to backend/.env.");
  process.exit(1);
}

try {
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");
  app.listen(port, "0.0.0.0", () => {
    console.log(`Todo API listening on port ${port}`);
  });
} catch (error) {
  console.error("Failed to connect to MongoDB:", error);
  process.exit(1);
}
