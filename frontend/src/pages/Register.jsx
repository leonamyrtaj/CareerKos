import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    company: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.post("/auth/register", form);
      login(data.token, data.user);
      navigate(data.user.role === "student" ? "/opportunities" : "/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <p className="eyebrow">Fillo këtu</p>
        <h1 className="auth-title">Krijo llogarinë tënde</h1>
        <p className="auth-sub">Bashkohu me CareerKos dhe gjej mundësinë tënde.</p>

        {error && <div className="notice notice-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="role-picker">
            <button
              type="button"
              className={`role-option ${form.role === "student" ? "active" : ""}`}
              onClick={() => set("role", "student")}
            >
              <span className="role-name">Jam student / kërkues pune</span>
              <span className="role-desc">Dua të gjej praktika dhe mundësi</span>
            </button>
            <button
              type="button"
              className={`role-option ${form.role === "employer" ? "active" : ""}`}
              onClick={() => set("role", "employer")}
            >
              <span className="role-name">Jam punëdhënës</span>
              <span className="role-desc">Dua të publikoj mundësi</span>
            </button>
          </div>

          <label className="field">
            <span>Emri i plotë</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Emri Mbiemri"
              required
            />
          </label>

          {form.role === "employer" && (
            <label className="field">
              <span>Emri i kompanisë / organizatës</span>
              <input
                type="text"
                value={form.company}
                onChange={(e) => set("company", e.target.value)}
                placeholder="p.sh. TechKos"
              />
            </label>
          )}

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="ti@email.com"
              required
            />
          </label>

          <label className="field">
            <span>Fjalëkalimi</span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              placeholder="Të paktën 6 karaktere"
              required
              minLength={6}
            />
          </label>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Duke u krijuar..." : "Krijo llogarinë"}
          </button>
        </form>

        <p className="auth-switch">
          Ke tashmë llogari? <Link to="/login">Kyçu</Link>
        </p>
      </div>
    </div>
  );
}
