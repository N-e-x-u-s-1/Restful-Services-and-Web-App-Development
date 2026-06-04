/**
 * FSM API entry point — mounts REST routes, Swagger docs, and global error handling.
 * Microservice-style modules: auth, users, extinguishers, inspections, maintenance,
 * reports, notifications, activity (audit log).
 */
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const extinguisherRoutes = require("./routes/extinguishers");
const inspectionRoutes = require("./routes/inspections");
const maintenanceRoutes = require("./routes/maintenance");
const reportRoutes = require("./routes/reports");
const notificationRoutes = require("./routes/notifications");
const activityRoutes = require("./routes/activity");

const app = express();
const PORT = process.env.PORT || 3001;

// Allow React dev server; credentials used if cookies are added later
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000", credentials: true }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "FSM API", timestamp: new Date().toISOString() });
});

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/api/docs.json", (_req, res) => res.json(swaggerSpec));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/extinguishers", extinguisherRoutes);
app.use("/api/inspections", inspectionRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/activity", activityRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  // PostgreSQL invalid UUID / bad input → 400 instead of 500
  if (err.code === "22P02" || err.code === "22007") {
    return res.status(400).json({ message: "Invalid request data." });
  }
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || "Internal server error.",
  });
});

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found." });
});

const server = app.listen(PORT, () => {
  console.log(`FSM API running on http://localhost:${PORT}`);
  console.log(`Swagger docs: http://localhost:${PORT}/api/docs`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`\nPort ${PORT} is already in use.`);
    console.error("Another backend instance may still be running.");
    console.error("On Windows, free the port with:");
    console.error(`  netstat -ano | findstr :${PORT}`);
    console.error("  taskkill /PID <PID> /F\n");
    process.exit(1);
  }
  throw err;
});
