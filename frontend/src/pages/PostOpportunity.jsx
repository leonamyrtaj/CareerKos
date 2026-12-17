import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const empty = {
  title: "",
  company: "",
  location: "",
  type: "internship",
  category: "",
  description: "",
  requirements: "",
  deadline: "",
  apply_link: "",
  salary: "",
};

export default function PostOpportunity() {
  const { id } = useParams();
  const editing = Boolean(id);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [loadingItem, setLoadingItem] = useState(editing);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user?.role === "employer" && user.company && !editing) {
      setForm((f) => ({ ...f, company: user.company }));
    }
  }, [user, editing]);

  useEffect(() => {
    if (!editing) return;
    api
      .get(`/opportunities/${id}`)
      .then((data) => {
        setForm({
          title: data.title || "",
          company: data.company || "",
          location: data.location || "",
          type: data.type || "internship",
          category: data.category || "",
          description: data.description || "",
          requirements: data.requirements || "",
          deadline: data.deadline ? String(data.deadline).slice(0, 10) : "",
          apply_link: data.apply_link || "",
          salary: data.salary || "",
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingItem(false));
  }, [id, editing]);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/opportunities/${id}`, form);
      } else {
        await api.post("/opportunities", form);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loadingItem) return <div className="page"><p className="empty-note">Duke u ngarkuar...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <p className="eyebrow">{editing ? "Ndrysho" : "Njoftim i ri"}</p>
        <h1 className="page-title">{editing ? "Ndrysho njoftimin" : "Publiko një mundësi"}</h1>
        <p className="page-sub">
          {editing ? "Përditëso detajet e njoftimit." : "Plotëso detajet dhe publiko mundësinë për kandidatët."}
        </p>
      </div>

      <div className="form-card">
        {error && <div className="notice notice-error">{error}</div>}
        <form onSubmit={handleSubmit} className="form">
          <label className="field">
            <span>Titulli i pozicionit / mundësisë *</span>
            <input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="p.sh. Frontend Developer Intern" required />
          </label>

          <div className="form-row">
            <label className="field">
              <span>Kompania / Organizata *</span>
              <input value={form.company} onChange={(e) => set("company", e.target.value)} placeholder="Emri i kompanisë" required />
            </label>
            <label className="field">
              <span>Lokacioni *</span>
              <input value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="p.sh. Prishtinë / Remote / Hibrid" required />
            </label>
          </div>

          <div className="form-row">
            <label className="field">
              <span>Lloji *</span>
              <select value={form.type} onChange={(e) => set("type", e.target.value)}>
                <option value="internship">Praktikë</option>
                <option value="job">Punë</option>
                <option value="training">Trajnim</option>
                <option value="scholarship">Bursë</option>
                <option value="volunteer">Vullnetarizëm</option>
              </select>
            </label>
            <label className="field">
              <span>Kategoria</span>
              <input value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="p.sh. Teknologji, Marketing, Financë" />
            </label>
          </div>

          <label className="field">
            <span>Përshkrimi *</span>
            <textarea rows="6" value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Përshkruaj rolin, përgjegjësitë dhe çfarë ofroni..." required />
          </label>

          <label className="field">
            <span>Kërkesat</span>
            <textarea rows="4" value={form.requirements} onChange={(e) => set("requirements", e.target.value)} placeholder="Aftësitë ose kualifikimet e nevojshme..." />
          </label>

          <div className="form-row">
            <label className="field">
              <span>Afati i aplikimit</span>
              <input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} />
            </label>
            <label className="field">
              <span>Paga / Kompensimi</span>
              <input value={form.salary} onChange={(e) => set("salary", e.target.value)} placeholder="p.sh. €500, Paguar, E papaguar" />
            </label>
          </div>

          <label className="field">
            <span>Linku për aplikim / email</span>
            <input value={form.apply_link} onChange={(e) => set("apply_link", e.target.value)} placeholder="https://... ose mailto:hr@kompania.com" />
          </label>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Duke ruajtur..." : editing ? "Ruaj ndryshimet" : "Publiko njoftimin"}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate("/dashboard")}>Anulo</button>
          </div>
        </form>
      </div>
    </div>
  );
}
