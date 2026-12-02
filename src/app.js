
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import todosRouter from "./routes/todos.js";

const app = express();

// Allowed frontend URLs from Render environment variables
const allowedOrigins = (process.env.CLIENT_URL ?? "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.disable("x-powered-by");

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }

      // Allow only configured frontend origins
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error("CORS blocked origin:", origin);
      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// JSON middleware
app.use(express.json({ limit: "10kb" }));

// Health check
app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
  });
});

// Todo API routes
app.use("/api/todos", todosRouter);

// 404 handler
app.use((_request, response) => {
  response.status(404).json({
    message: "API route not found",
  });
});

// Error handler
app.use((error, _request, response, _next) => {
  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    return response.status(400).json({
      message: error.message,
    });
  }

  if (error instanceof SyntaxError && "body" in error) {
    return response.status(400).json({
      message: "Invalid JSON body",
    });
  }

  console.error("Server error:", error);

  response.status(500).json({
    message: "Internal server error",
  });
});

// Debug allowed origins
console.log("Allowed frontend origins:", allowedOrigins);

export default app;
