import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../db.js";
import { authRequired } from "../middleware/auth.js";

const router = express.Router();

function makeToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET || "dev_secret",
    { expiresIn: "7d" }
  );
}

router.post("/register", (req, res) => {
  const { name, email, password, role, company } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Emri, email dhe fjalëkalimi janë të detyrueshëm." });
  }
  if (!["student", "employer"].includes(role)) {
    return res.status(400).json({ error: "Roli duhet të jetë student ose employer." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Fjalëkalimi duhet të ketë të paktën 6 karaktere." });
  }
  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
  if (exists) return res.status(409).json({ error: "Ky email është i regjistruar tashmë." });

  const hash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare("INSERT INTO users (name, email, password, role, company) VALUES (?, ?, ?, ?, ?)")
    .run(name.trim(), email.toLowerCase().trim(), hash, role, role === "employer" ? (company || "").trim() : "");

  const user = { id: Number(info.lastInsertRowid), name: name.trim(), email: email.toLowerCase().trim(), role };
  const token = makeToken(user);
  res.status(201).json({ token, user: { ...user, company: role === "employer" ? (company || "").trim() : "" } });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email dhe fjalëkalimi janë të detyrueshëm." });
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase().trim());
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Email ose fjalëkalim i pasaktë." });
  }
  const token = makeToken(user);
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, company: user.company },
  });
});

router.get("/me", authRequired, (req, res) => {
  const user = db.prepare("SELECT id, name, email, role, company, created_at FROM users WHERE id = ?").get(req.user.id);
  if (!user) return res.status(404).json({ error: "Përdoruesi nuk u gjet." });
  res.json({ user });
});

export default router;
