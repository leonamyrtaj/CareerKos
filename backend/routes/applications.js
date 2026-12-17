import express from "express";
import db from "../db.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Student: apply to opportunity
router.post("/", authRequired, requireRole("student"), (req, res) => {
  const { opportunity_id, message, cv_link } = req.body || {};
  if (!opportunity_id) return res.status(400).json({ error: "opportunity_id mungon." });
  const opp = db.prepare("SELECT id FROM opportunities WHERE id = ?").get(opportunity_id);
  if (!opp) return res.status(404).json({ error: "Njoftimi nuk u gjet." });
  try {
    const info = db
      .prepare("INSERT INTO applications (user_id, opportunity_id, message, cv_link) VALUES (?, ?, ?, ?)")
      .run(req.user.id, opportunity_id, (message || "").trim(), (cv_link || "").trim());
    const created = db.prepare("SELECT * FROM applications WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (e) {
    if (String(e.message).includes("UNIQUE")) {
      return res.status(409).json({ error: "Ke aplikuar tashmë në këtë njoftim." });
    }
    throw e;
  }
});

// Student: my applications
router.get("/mine", authRequired, requireRole("student"), (req, res) => {
  const rows = db
    .prepare(
      `SELECT a.*, o.title, o.company, o.location, o.type
       FROM applications a
       JOIN opportunities o ON o.id = a.opportunity_id
       WHERE a.user_id = ?
       ORDER BY a.created_at DESC`
    )
    .all(req.user.id);
  res.json(rows);
});

// Employer/Admin: applications for an opportunity they own
router.get("/opportunity/:id", authRequired, requireRole("employer", "admin"), (req, res) => {
  const opp = db.prepare("SELECT * FROM opportunities WHERE id = ?").get(req.params.id);
  if (!opp) return res.status(404).json({ error: "Njoftimi nuk u gjet." });
  if (req.user.role !== "admin" && opp.created_by !== req.user.id) {
    return res.status(403).json({ error: "Nuk keni leje." });
  }
  const rows = db
    .prepare(
      `SELECT a.*, u.name as applicant_name, u.email as applicant_email
       FROM applications a JOIN users u ON u.id = a.user_id
       WHERE a.opportunity_id = ?
       ORDER BY a.created_at DESC`
    )
    .all(req.params.id);
  res.json(rows);
});

// Employer/Admin: update application status
router.patch("/:id/status", authRequired, requireRole("employer", "admin"), (req, res) => {
  const { status } = req.body || {};
  const allowed = ["pending", "review", "accepted", "rejected"];
  if (!allowed.includes(status)) return res.status(400).json({ error: "Status i pavlefshëm." });
  const app = db
    .prepare(
      `SELECT a.*, o.created_by FROM applications a
       JOIN opportunities o ON o.id = a.opportunity_id
       WHERE a.id = ?`
    )
    .get(req.params.id);
  if (!app) return res.status(404).json({ error: "Aplikimi nuk u gjet." });
  if (req.user.role !== "admin" && app.created_by !== req.user.id) {
    return res.status(403).json({ error: "Nuk keni leje." });
  }
  db.prepare("UPDATE applications SET status = ? WHERE id = ?").run(status, req.params.id);
  res.json({ ...app, status });
});

export default router;
