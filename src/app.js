import express from "express";
import cors from "cors";
import { createStudentRouter } from "./routes/studentRoutes.js";

export function createApp(repo) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", async (_req, res) => {
    try {
      await repo.ping();
      res.json({ status: "ok", database: "connected" });
    } catch (err) {
      res.status(500).json({ status: "error", database: "disconnected", message: err.message });
    }
  });

  app.use("/api/students", createStudentRouter(repo));

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
