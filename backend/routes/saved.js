import express from "express";
import db from "../db.js";
import { authRequired } from "../middleware/auth.js";

const router = express.Router();

// List saved opportunities for current user
router.get("/", authRequired, (req, res) => {
  const rows = db
    .prepare(
      `SELECT o.* FROM saved s
       JOIN opportunities o ON o.id = s.opportunity_id
       WHERE s.user_id = ?
       ORDER BY s.created_at DESC`
    )
    .all(req.user.id);
  res.json(rows);
});

// Save
router.post("/:opportunityId", authRequired, (req, res) => {
  const opp = db.prepare("SELECT id FROM opportunities WHERE id = ?").get(req.params.opportunityId);
  if (!opp) return res.status(404).json({ error: "Njoftimi nuk u gjet." });
  db.prepare("INSERT OR IGNORE INTO saved (user_id, opportunity_id) VALUES (?, ?)").run(
    req.user.id,
    req.params.opportunityId
  );
  res.json({ ok: true });
});

// Unsave
router.delete("/:opportunityId", authRequired, (req, res) => {
  db.prepare("DELETE FROM saved WHERE user_id = ? AND opportunity_id = ?").run(
    req.user.id,
    req.params.opportunityId
  );
  res.json({ ok: true });
});

export default router;
