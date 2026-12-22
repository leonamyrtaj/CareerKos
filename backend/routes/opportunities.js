import express from "express";
import db from "../db.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Normalize text: lowercase + remove Albanian/special diacritics (ë→e, ç→c, ...)
function norm(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// Stem: removes trailing vowels so "Prishtina" / "Prishtinë" / "prishtine" all match
function stem(value) {
  return norm(value).replace(/[aeiouy]+$/g, "");
}

// Loose match: works with or without diacritics, partial words and definite/indefinite forms
function looseMatch(field, query) {
  const v = norm(field);
  const q = norm(query);
  if (!q) return true;
  if (v.includes(q)) return true;
  const vs = stem(v);
  const qs = stem(q);
  if (qs.length >= 3 && vs.includes(qs)) return true;
  return false;
}

const typeAliases = {
  internship: ["internship", "praktike", "praktika", "praktic"],
  job: ["job", "pune", "puna", "pun"],
  training: ["training", "trajnim", "trajnime", "trajnimi"],
  scholarship: ["scholarship", "burse", "bursa", "burs"],
  volunteer: ["volunteer", "vullnetar", "vullnetarizem", "vullnetarizmi"],
};

function haystack(o) {
  return norm(
    [
      o.title,
      o.company,
      o.location,
      o.category,
      o.description,
      o.requirements,
      o.salary,
      ...(typeAliases[o.type] || []),
    ].join(" ")
  );
}

// Public: list opportunities with filters
router.get("/", (req, res) => {
  const { type, location, q, category } = req.query;

  const rows = db
    .prepare(
      `SELECT o.*, u.name as poster_name FROM opportunities o
       JOIN users u ON u.id = o.created_by
       WHERE o.approved = 1
       ORDER BY o.created_at DESC`
    )
    .all();

  const qWords = norm(q).split(/\s+/).filter(Boolean);
  const filtered = rows.filter((o) => {
    if (type && type !== "all" && o.type !== type) return false;
    if (location && !looseMatch(o.location, location)) return false;
    if (category && !looseMatch(o.category, category)) return false;
    if (qWords.length) {
      const text = haystack(o);
      if (!qWords.every((w) => looseMatch(text, w))) return false;
    }
    return true;
  });

  res.json(filtered);
});

// Public: distinct cities/locations for autocomplete suggestions
router.get("/locations/list", (_req, res) => {
  const rows = db
    .prepare("SELECT DISTINCT location FROM opportunities WHERE approved = 1 ORDER BY location")
    .all();
  res.json(rows.map((r) => r.location));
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
