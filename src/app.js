import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import todosRouter from "./routes/todos.js";

const app = express();
const allowedOrigins = (process.env.CLIENT_URL ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api/todos", todosRouter);

app.use((error, _request, response, _next) => {
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return response.status(400).json({ message: error.message });
  }
  if (error instanceof SyntaxError && "body" in error) {
    return response.status(400).json({ message: "Invalid JSON body" });
  }
  console.error(error);
  response.status(500).json({ message: "Internal server error" });
});

export default app;
