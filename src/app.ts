import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import routes from "./routes/index.js";

const app = express();

// CORS — only allow configured frontend origin
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));

// Body parsing
app.use(express.json());

// Request logging — dev only
if (env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// All API routes under /api/v1
app.use("/api/v1", routes);

// Centralized error handler — MUST be last
app.use(errorMiddleware);

export default app;
