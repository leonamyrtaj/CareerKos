import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import OpportunityCard from "../components/OpportunityCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Opportunities() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cities, setCities] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/opportunities/locations/list").then(setCities).catch(() => {});
  }, []);

  const q = searchParams.get("q") || "";
  const type = searchParams.get("type") || "all";
  const location = searchParams.get("location") || "";

  const [qInput, setQInput] = useState(q);
  const [locInput, setLocInput] = useState(location);

  // Live filtering: update the URL automatically 350ms after typing stops
  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams();
      if (qInput.trim()) next.set("q", qInput.trim());
      if (type && type !== "all") next.set("type", type);
      if (locInput.trim()) next.set("location", locInput.trim());
      if (next.toString() !== searchParams.toString()) {
        setSearchParams(next, { replace: true });
      }
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qInput, locInput, type, searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (type && type !== "all") params.set("type", type);
    if (location) params.set("location", location);
    const qs = params.toString();
    api
      .get(`/opportunities${qs ? `?${qs}` : ""}`)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [q, type, location]);

  useEffect(() => {
    if (user?.role === "student") {
      api.get("/saved").then((rows) => setSavedIds(new Set(rows.map((r) => r.id)))).catch(() => {});
    }
  }, [user]);

  async function toggleSave(id) {
    if (!user) return navigate("/login");
    if (user.role !== "student") return;
    const isSaved = savedIds.has(id);
    try {
      if (isSaved) await api.del(`/saved/${id}`);
      else await api.post(`/saved/${id}`);
      setSavedIds((prev) => {
        const next = new Set(prev);
        isSaved ? next.delete(id) : next.add(id);
        return next;
      });
    } catch {}
  }

  function applyFilters(e) {
    e?.preventDefault();
    const next = new URLSearchParams();
    if (qInput.trim()) next.set("q", qInput.trim());
    if (type !== "all") next.set("type", type);
    if (locInput.trim()) next.set("location", locInput.trim());
    setSearchParams(next, { replace: true });
  }

  function setType(nextType) {
    const next = new URLSearchParams(searchParams);
    if (nextType === "all") next.delete("type");
    else next.set("type", nextType);
    setSearchParams(next);
  }

  function clearFilters() {
    setQInput("");
    setLocInput("");
    setSearchParams({}, { replace: true });
  }

  const title = useMemo(() => {
    const map = {
      internship: "Praktika",
      job: "Punë",
      training: "Trajnime",
      scholarship: "Bursa",
      volunteer: "Vullnetarizëm",
    };
    return map[type] || "Të gjitha mundësitë";
  }, [type]);

  return (
    <div className="page">
      <div className="page-header">
        <p className="eyebrow">Eksploro</p>
        <h1 className="page-title">{title}</h1>
        <p className="page-sub">Gjej mundësinë që i përshtatet qëllimeve të tua në Kosovë.</p>
      </div>

      <div className="filters-bar">
        <form className="filters-form" onSubmit={applyFilters}>
          <div className="filter-input-wrap">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="filter-icon"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
            <input
              className="filter-input"
              placeholder="Kërko titull, kompani, fjalë kyçe..."
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
            />
          </div>
          <div className="filter-input-wrap">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="filter-icon"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.7"/></svg>
            <input
              className="filter-input"
              list="city-options"
              placeholder="Qyteti (p.sh. Prishtinë, Prizren, Remote...)"
              value={locInput}
              onChange={(e) => setLocInput(e.target.value)}
            />
            <datalist id="city-options">
              {cities.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <button type="submit" className="btn btn-primary">Filtro</button>
          {(q || location || type !== "all") && (
            <button type="button" className="btn btn-ghost" onClick={clearFilters}>
              Pastro
            </button>
          )}
        </form>

        <div className="filter-tabs">
          {[
            ["all", "Të gjitha"],
            ["internship", "Praktika"],
            ["job", "Punë"],
            ["training", "Trajnime"],
            ["scholarship", "Bursa"],
            ["volunteer", "Vullnetarizëm"],
          ].map(([val, label]) => (
            <button
              key={val}
              className={`filter-tab ${type === val ? "active" : ""}`}
              onClick={() => setType(val)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="empty-note">Duke u ngarkuar...</p>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <h3>Nuk u gjet asnjë mundësi</h3>
          <p>Provo të ndryshosh filtrat ose fjalët kyçe.</p>
          <button className="btn btn-outline" onClick={clearFilters}>Pastro filtrat</button>
        </div>
      ) : (
        <>
          <p className="results-count">{items.length} mundësi{items.length === 1 ? "" : ""} u gjetën</p>
          <div className="cards-grid">
            {items.map((item) => (
              <OpportunityCard
                key={item.id}
                item={item}
                saved={savedIds.has(item.id)}
                onToggleSave={toggleSave}
                showSave={user?.role === "student"}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
