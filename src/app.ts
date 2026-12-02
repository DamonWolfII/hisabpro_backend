import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { env } from "./config/env";
import { AppError } from "./utils/app-error";
import authRoutes from "./modules/auth/auth.routes";
import { authenticate } from "./middleware/auth.middleware";
import categoryRoutes from "./modules/categories/category.routes";
import unitRoutes from "./modules/units/unit.routes";
import unitConversionRoutes from "./modules/unit-conversions/unit-conversion.routes";
import warehouseRoutes from "./modules/warehouses/warehouse.routes";
import productRoutes from "./modules/products/product.routes";
import stockRoutes from './modules/inventory/stock.routes';

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Request parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// HTTP request logging
if (env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "HisabPro API is running",
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

app.get("/api/auth/me", authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authenticated successfully.",
    data: {
      userId: req.auth?.userId,
      dealerId: req.auth?.dealerId,
      userType: req.auth?.userType,
      sessionId: req.auth?.sessionId,
    },
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/units", unitRoutes);
app.use("/api/unit-conversions", unitConversionRoutes);
app.use("/api/warehouses", warehouseRoutes);
app.use("/api/products", productRoutes);
app.use("/api/inventory", stockRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "The requested resource was not found.",
  });
});

// Centralized error handler
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (res.headersSent) {
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  console.error("Unhandled application error:", error);

  res.status(500).json({
    success: false,
    message:
      env.NODE_ENV === "production"
        ? "Internal server error."
        : error instanceof Error
          ? error.message
          : "An unexpected error occurred.",
  });
};

app.use(errorHandler);

export default app;
