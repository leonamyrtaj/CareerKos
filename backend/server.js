import "dotenv/config";
import express from "express";
import cors from "cors";
import "./db.js"; // init + seed
import authRoutes from "./routes/auth.js";
import opportunityRoutes from "./routes/opportunities.js";
import savedRoutes from "./routes/saved.js";
import applicationRoutes from "./routes/applications.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true, name: "CareerKos API" }));

app.use("/api/auth", authRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/saved", savedRoutes);
app.use("/api/applications", applicationRoutes);

// Basic error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Gabim i brendshëm i serverit." });
});

app.listen(PORT, () => {
  console.log(`CareerKos API running on http://localhost:${PORT}`);
});
