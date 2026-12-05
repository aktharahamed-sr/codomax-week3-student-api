import { Router } from "express";
import { validateStudentPayload } from "../validators/studentValidator.js";

export function createStudentRouter(repo) {
  const router = Router();

  router.get("/", async (req, res, next) => {
    try {
      const q = String(req.query.q || "").trim();
      const department = String(req.query.department || "").trim();
      const students = await repo.findAll({ q, department });
      res.json({ count: students.length, data: students });
    } catch (err) {
      next(err);
    }
  });

  router.get("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid student ID." });
      }
      const student = await repo.findById(id);
      if (!student) {
        return res.status(404).json({ error: "Student not found." });
      }
      return res.json({ data: student });
    } catch (err) {
      return next(err);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      const validation = validateStudentPayload(req.body || {});
      if (!validation.isValid) {
        return res.status(400).json({ error: "Validation failed", details: validation.errors });
      }
      const created = await repo.create(validation.data);
      return res.status(201).json({ message: "Student registered successfully", data: created });
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY" || err.code === "DUPLICATE_ENTRY") {
        return res.status(409).json({ error: "Roll number or email already exists." });
      }
      return next(err);
    }
  });

  router.put("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid student ID." });
      }
      const validation = validateStudentPayload(req.body || {});
      if (!validation.isValid) {
        return res.status(400).json({ error: "Validation failed", details: validation.errors });
      }
      const updated = await repo.update(id, validation.data);
      if (!updated) {
        return res.status(404).json({ error: "Student not found." });
      }
      return res.json({ message: "Student updated successfully", data: updated });
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY" || err.code === "DUPLICATE_ENTRY") {
        return res.status(409).json({ error: "Roll number or email already exists." });
      }
      return next(err);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid student ID." });
      }
      const deleted = await repo.remove(id);
      if (!deleted) {
        return res.status(404).json({ error: "Student not found." });
      }
      return res.json({ message: "Student deleted successfully" });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
