import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.post("/auth/login", { email, password });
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
      <div className="auth-card">
        <p className="eyebrow">Mirë se u ktheve</p>
        <h1 className="auth-title">Kyçu në CareerKos</h1>
        <p className="auth-sub">Vazhdo kërkimin për mundësinë tënde të radhës.</p>

        {error && <div className="notice notice-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form">
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ti@email.com"
              required
            />
          </label>
          <label className="field">
            <span>Fjalëkalimi</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Fjalëkalimi yt"
              required
            />
          </label>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Duke u kyçur..." : "Kyçu"}
          </button>
        </form>

        <p className="auth-switch">
          Nuk ke llogari? <Link to="/register">Regjistrohu</Link>
        </p>

        <div className="auth-hint">
          <strong>Demo admin:</strong> admin@careerkos.com / admin123
        </div>
      </div>
    </div>
  );
}
