import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate } from "../components/OpportunityCard.jsx";

const typeLabels = {
  job: "Punë",
  internship: "Praktikë",
  training: "Trajnim",
  scholarship: "Bursë",
  volunteer: "Vullnetarizëm",
};

export default function OpportunityDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [applyMsg, setApplyMsg] = useState("");
  const [cvLink, setCvLink] = useState("");
  const [showApply, setShowApply] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    api
      .get(`/opportunities/${id}`)
      .then(setItem)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.role === "student") {
      api.get("/saved").then((rows) => setSaved(rows.some((r) => r.id === Number(id)))).catch(() => {});
      api.get("/applications/mine").then((rows) => setApplied(rows.some((a) => a.opportunity_id === Number(id)))).catch(() => {});
    }
  }, [user, id]);

  async function toggleSave() {
    if (!user) return navigate("/login");
    try {
      if (saved) await api.del(`/saved/${id}`);
      else await api.post(`/saved/${id}`);
      setSaved(!saved);
    } catch {}
  }

  async function submitApplication(e) {
    e.preventDefault();
    if (!user) return navigate("/login");
    try {
      await api.post("/applications", {
        opportunity_id: Number(id),
        message: applyMsg,
        cv_link: cvLink,
      });
      setApplied(true);
      setShowApply(false);
      setStatusMsg("Aplikimi u dërgua me sukses!");
    } catch (err) {
      setStatusMsg(err.message);
    }
  }

  if (loading) return <div className="page"><p className="empty-note">Duke u ngarkuar...</p></div>;
  if (error || !item) {
    return (
      <div className="page">
        <div className="empty-state">
          <h3>Njoftimi nuk u gjet</h3>
          <p>{error || "Ky njoftim mund të jetë fshirë."}</p>
          <Link to="/opportunities" className="btn btn-primary">Kthehu te mundësitë</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page detail-page">
      <Link to="/opportunities" className="back-link">← Kthehu te mundësitë</Link>

      <div className="detail-layout">
        <article className="detail-main">
          <div className="detail-top">
            <span className="tag tag-blue">{typeLabels[item.type] || item.type}</span>
            {item.category && <span className="tag tag-muted">{item.category}</span>}
          </div>
          <h1 className="detail-title">{item.title}</h1>
          <p className="detail-company">{item.company}</p>

          <div className="detail-meta">
            <span className="meta-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.7"/></svg>
              {item.location}
            </span>
            {item.deadline && (
              <span className="meta-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
                Afati: {formatDate(item.deadline)}
              </span>
            )}
            {item.salary && (
              <span className="meta-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2v20M17 7c0-2-2.2-3-5-3s-5 1-5 3 2 2.7 5 3 5 1 5 3-2.2 3-5 3-5-1-5-3"/></svg>
                {item.salary}
              </span>
            )}
          </div>

          <div className="detail-block">
            <h2>Përshkrimi</h2>
            <p className="detail-text">{item.description}</p>
          </div>

          {item.requirements && (
            <div className="detail-block">
              <h2>Kërkesat</h2>
              <p className="detail-text">{item.requirements}</p>
            </div>
          )}

          {statusMsg && <div className="notice notice-success">{statusMsg}</div>}

          {showApply && !applied && (
            <form className="apply-form" onSubmit={submitApplication}>
              <h3>Apliko për këtë mundësi</h3>
              <label className="field">
                <span>Mesazh i shkurtër (opsional)</span>
                <textarea
                  rows="4"
                  placeholder="Përshkruaj shkurt pse je i përshtatshëm..."
                  value={applyMsg}
                  onChange={(e) => setApplyMsg(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Linku i CV-së / LinkedIn / Portfolio (opsional)</span>
                <input
                  type="url"
                  placeholder="https://..."
                  value={cvLink}
                  onChange={(e) => setCvLink(e.target.value)}
                />
              </label>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Dërgo aplikimin</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowApply(false)}>Anulo</button>
              </div>
            </form>
          )}
        </article>

        <aside className="detail-aside">
          <div className="aside-card">
            <h3>Interesuar?</h3>
            <p className="aside-note">Apliko drejtpërdrejt ose ruaje për më vonë.</p>

            {user?.role === "student" ? (
              <>
                <button
                  className="btn btn-primary btn-block"
                  onClick={() => setShowApply(true)}
                  disabled={applied}
                >
                  {applied ? "Ke aplikuar ✓" : "Apliko tani"}
                </button>
                <button className="btn btn-outline btn-block" onClick={toggleSave}>
                  {saved ? "E ruajtur" : "Ruaj mundësinë"}
                </button>
              </>
            ) : !user ? (
              <>
                <Link to="/login" className="btn btn-primary btn-block">Kyçu për të aplikuar</Link>
                <Link to="/register" className="btn btn-outline btn-block">Krijo llogari</Link>
              </>
            ) : (
              <p className="aside-note">Aplikimi është i disponueshëm për llogaritë e studentëve.</p>
            )}

            {item.apply_link && (
              <a href={item.apply_link} target="_blank" rel="noreferrer" className="external-link">
                Apliko në faqen e kompanisë ↗
              </a>
            )}
          </div>

          <div className="aside-card aside-card-muted">
            <h4>Rreth kompanisë</h4>
            <p className="aside-company">{item.company}</p>
            {item.poster_company && <p className="aside-note">{item.poster_company}</p>}
            <p className="aside-note">Lokacioni: {item.location}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
