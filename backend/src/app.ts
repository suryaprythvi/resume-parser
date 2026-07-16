import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";
import parserRouter from "./routes/parser.routes";
import { errorHandler } from "./middleware/error.middleware";

const app = express();

// Security headers
app.use(helmet());

// CORS configuration (allow requests from the frontend dev server)
app.use(
  cors({
    origin: "*", // Keep simple, or restrict to localhost:5173 / localhost:3000
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Compression for API responses
app.use(compression());

// Parse JSON and URL-encoded bodies if needed
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiter: 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again after 15 minutes.",
  },
});
app.use(limiter);

// Bind routes
app.use("/api/parser", parserRouter);

// Basic health check
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// Error handling middleware
app.use(errorHandler);

export default app;
