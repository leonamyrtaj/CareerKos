import express from "express";
import db from "../db.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Public: list opportunities with filters
router.get("/", (req, res) => {
  const { type, location, q, category, mine } = req.query;
  const conditions = ["o.approved = 1"];
  const params = [];

  if (type && type !== "all") {
    conditions.push("o.type = ?");
    params.push(type);
  }
  if (location) {
    conditions.push("o.location LIKE ?");
    params.push(`%${location}%`);
  }
  if (category) {
    conditions.push("o.category LIKE ?");
    params.push(`%${category}%`);
  }
  if (q) {
    conditions.push("(o.title LIKE ? OR o.company LIKE ? OR o.description LIKE ? OR o.location LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }

  // "mine" handled separately via /mine endpoint, but keep safe
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT o.*, u.name as poster_name FROM opportunities o
       JOIN users u ON u.id = o.created_by
       ${where}
       ORDER BY o.created_at DESC`
    )
    .all(...params);
  res.json(rows);
});

// Employer: my posted opportunities
router.get("/mine/list", authRequired, requireRole("employer", "admin"), (req, res) => {
  const rows = db
    .prepare(
      `SELECT o.*, 
        (SELECT COUNT(*) FROM applications a WHERE a.opportunity_id = o.id) as applications_count
       FROM opportunities o WHERE o.created_by = ? ORDER BY o.created_at DESC`
    )
    .all(req.user.id);
  res.json(rows);
});

// Admin: all opportunities including unapproved
router.get("/admin/all", authRequired, requireRole("admin"), (req, res) => {
  const rows = db
    .prepare(
      `SELECT o.*, u.name as poster_name,
        (SELECT COUNT(*) FROM applications a WHERE a.opportunity_id = o.id) as applications_count
       FROM opportunities o JOIN users u ON u.id = o.created_by
       ORDER BY o.created_at DESC`
    )
    .all();
  res.json(rows);
});

// Public: single opportunity
router.get("/:id", (req, res) => {
  const row = db
    .prepare(
      `SELECT o.*, u.name as poster_name, u.company as poster_company
       FROM opportunities o JOIN users u ON u.id = o.created_by
       WHERE o.id = ?`
    )
    .get(req.params.id);
  if (!row) return res.status(404).json({ error: "Njoftimi nuk u gjet." });
  res.json(row);
});

// Create opportunity (employer or admin)
router.post("/", authRequired, requireRole("employer", "admin"), (req, res) => {
  const { title, company, location, type, category, description, requirements, deadline, apply_link, salary } =
    req.body || {};
  if (!title || !company || !location || !type || !description) {
    return res.status(400).json({ error: "Titulli, kompania, lokacioni, lloji dhe përshkrimi janë të detyrueshëm." });
  }
  const allowed = ["job", "internship", "training", "scholarship", "volunteer"];
  if (!allowed.includes(type)) return res.status(400).json({ error: "Lloj i pavlefshëm." });

  // Admin posts auto-approved; employers auto-approved for MVP (can be changed to 0 for moderation)
  const approved = 1;
  const info = db
    .prepare(
      `INSERT INTO opportunities
       (title,company,location,type,category,description,requirements,deadline,apply_link,salary,created_by,approved)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
    )
    .run(
      title.trim(),
      company.trim(),
      location.trim(),
      type,
      (category || "General").trim(),
      description.trim(),
      (requirements || "").trim(),
      deadline || null,
      (apply_link || "").trim(),
      (salary || "").trim(),
      req.user.id,
      approved
    );
  const created = db.prepare("SELECT * FROM opportunities WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json(created);
});

// Update opportunity (owner or admin)
router.put("/:id", authRequired, requireRole("employer", "admin"), (req, res) => {
  const existing = db.prepare("SELECT * FROM opportunities WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Njoftimi nuk u gjet." });
  if (req.user.role !== "admin" && existing.created_by !== req.user.id) {
    return res.status(403).json({ error: "Nuk keni leje ta ndryshoni këtë njoftim." });
  }
  const { title, company, location, type, category, description, requirements, deadline, apply_link, salary } =
    req.body || {};
  db.prepare(
    `UPDATE opportunities SET
      title = ?, company = ?, location = ?, type = ?, category = ?,
      description = ?, requirements = ?, deadline = ?, apply_link = ?, salary = ?
     WHERE id = ?`
  ).run(
    (title ?? existing.title).trim(),
    (company ?? existing.company).trim(),
    (location ?? existing.location).trim(),
    type ?? existing.type,
    (category ?? existing.category).trim(),
    (description ?? existing.description).trim(),
    (requirements ?? existing.requirements).trim(),
    deadline ?? existing.deadline,
    (apply_link ?? existing.apply_link).trim(),
    (salary ?? existing.salary).trim(),
    req.params.id
  );
  const updated = db.prepare("SELECT * FROM opportunities WHERE id = ?").get(req.params.id);
  res.json(updated);
});

// Delete (owner or admin)
router.delete("/:id", authRequired, (req, res) => {
  const existing = db.prepare("SELECT * FROM opportunities WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Njoftimi nuk u gjet." });
  if (req.user.role !== "admin" && existing.created_by !== req.user.id) {
    return res.status(403).json({ error: "Nuk keni leje ta fshini këtë njoftim." });
  }
  db.prepare("DELETE FROM opportunities WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// Admin: toggle approval
router.patch("/:id/approve", authRequired, requireRole("admin"), (req, res) => {
  const existing = db.prepare("SELECT * FROM opportunities WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Njoftimi nuk u gjet." });
  const approved = existing.approved ? 0 : 1;
  db.prepare("UPDATE opportunities SET approved = ? WHERE id = ?").run(approved, req.params.id);
  res.json({ ...existing, approved });
});

export default router;
