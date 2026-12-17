import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate } from "../components/OpportunityCard.jsx";

const typeLabels = { job: "Punë", internship: "Praktikë", training: "Trajnim", scholarship: "Bursë", volunteer: "Vullnetarizëm" };

export default function Dashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [appsByOpp, setAppsByOpp] = useState({});
  const [loadingApps, setLoadingApps] = useState({});

  function load() {
    setLoading(true);
    const endpoint = user.role === "admin" ? "/opportunities/admin/all" : "/opportunities/mine/list";
    api
      .get(endpoint)
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.role]);

  async function handleDelete(id) {
    if (!confirm("A je i sigurt që do ta fshish këtë njoftim?")) return;
    try {
      await api.del(`/opportunities/${id}`);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (e) {
      alert(e.message);
    }
  }

  async function toggleApproval(item) {
    try {
      const updated = await api.patch(`/opportunities/${item.id}/approve`);
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, approved: updated.approved } : x)));
    } catch (e) {
      alert(e.message);
    }
  }

  async function loadApps(oppId) {
    if (expanded === oppId) {
      setExpanded(null);
      return;
    }
    setExpanded(oppId);
    if (appsByOpp[oppId]) return;
    setLoadingApps((p) => ({ ...p, [oppId]: true }));
    try {
      const rows = await api.get(`/applications/opportunity/${oppId}`);
      setAppsByOpp((p) => ({ ...p, [oppId]: rows }));
    } catch {
      setAppsByOpp((p) => ({ ...p, [oppId]: [] }));
    } finally {
      setLoadingApps((p) => ({ ...p, [oppId]: false }));
    }
  }

  async function setStatus(appId, oppId, status) {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      setAppsByOpp((p) => ({
        ...p,
        [oppId]: (p[oppId] || []).map((a) => (a.id === appId ? { ...a, status } : a)),
      }));
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="page">
      <div className="page-header page-header-row">
        <div>
          <p className="eyebrow">Paneli</p>
          <h1 className="page-title">
            {user.role === "admin" ? "Paneli i administratorit" : "Njoftimet e mia"}
          </h1>
          <p className="page-sub">
            {user.role === "admin"
              ? "Menaxho të gjitha njoftimet në platformë."
              : "Publiko dhe menaxho mundësitë për kandidatët."}
          </p>
        </div>
        <Link to="/post" className="btn btn-primary">+ Publiko njoftim</Link>
      </div>

      {error && <div className="notice notice-error">{error}</div>}

      {loading ? (
        <p className="empty-note">Duke u ngarkuar...</p>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <h3>Nuk ke asnjë njoftim të publikuar</h3>
          <p>Publiko mundësinë e parë dhe lidhu me talentët e rinj në Kosovë.</p>
          <Link to="/post" className="btn btn-primary">Publiko njoftim</Link>
        </div>
      ) : (
        <div className="dash-list">
          {items.map((item) => (
            <div key={item.id} className="dash-card">
              <div className="dash-card-main">
                <div className="dash-card-top">
                  <span className="tag tag-blue">{typeLabels[item.type] || item.type}</span>
                  {user.role === "admin" && (
                    <span className={`tag ${item.approved ? "tag-green" : "tag-amber"}`}>
                      {item.approved ? "Aprovuar" : "Në pritje"}
                    </span>
                  )}
                </div>
                <h3 className="dash-title">{item.title}</h3>
                <p className="dash-meta">
                  {item.company} · {item.location} · Afati: {formatDate(item.deadline) || "—"}
                </p>
                {user.role === "admin" && <p className="dash-meta">Postuar nga: {item.poster_name}</p>}
              </div>
              <div className="dash-card-actions">
                <button className="btn btn-ghost btn-small" onClick={() => loadApps(item.id)}>
                  {expanded === item.id ? "Mbyll" : `Aplikime (${item.applications_count ?? 0})`}
                </button>
                <Link to={`/post/${item.id}`} className="btn btn-ghost btn-small">Ndrysho</Link>
                {user.role === "admin" && (
                  <button className="btn btn-ghost btn-small" onClick={() => toggleApproval(item)}>
                    {item.approved ? "Fshih" : "Aprovo"}
                  </button>
                )}
                <button className="btn btn-ghost btn-small danger" onClick={() => handleDelete(item.id)}>Fshi</button>
              </div>

              {expanded === item.id && (
                <div className="dash-apps">
                  <h4>Aplikimet</h4>
                  {loadingApps[item.id] ? (
                    <p className="empty-note">Duke u ngarkuar...</p>
                  ) : (appsByOpp[item.id] || []).length === 0 ? (
                    <p className="empty-note">Ende nuk ka aplikime për këtë njoftim.</p>
                  ) : (
                    <div className="apps-list">
                      {(appsByOpp[item.id] || []).map((a) => (
                        <div key={a.id} className="app-row">
                          <div className="app-row-main">
                            <div className="app-name">{a.applicant_name}</div>
                            <div className="app-email">{a.applicant_email}</div>
                            {a.message && <p className="app-msg">“{a.message}”</p>}
                            {a.cv_link && (
                              <a className="external-link" href={a.cv_link} target="_blank" rel="noreferrer">
                                Shiko CV / profilin ↗
                              </a>
                            )}
                          </div>
                          <div className="app-row-side">
                            <select
                              className="status-select"
                              value={a.status}
                              onChange={(e) => setStatus(a.id, item.id, e.target.value)}
                            >
                              <option value="pending">Në pritje</option>
                              <option value="review">Në shqyrtim</option>
                              <option value="accepted">Pranuar</option>
                              <option value="rejected">Refuzuar</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
