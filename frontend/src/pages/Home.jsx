import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import OpportunityCard from "../components/OpportunityCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const categories = [
  { key: "internship", label: "Praktika", desc: "Hapi i parë në karrierë" },
  { key: "job", label: "Punë", desc: "Pozita junior & entry-level" },
  { key: "training", label: "Trajnime", desc: "Rrit aftësitë e tua" },
  { key: "scholarship", label: "Bursa", desc: "Mbështetje për studime" },
];

export default function Home() {
  const [latest, setLatest] = useState([]);
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [location, setLocation] = useState("");
  const [cities, setCities] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/opportunities").then((data) => setLatest(data.slice(0, 6))).catch(() => {});
    api.get("/opportunities/locations/list").then(setCities).catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.role === "student") {
      api.get("/saved").then((rows) => setSavedIds(new Set(rows.map((r) => r.id)))).catch(() => {});
    } else {
      setSavedIds(new Set());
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
        if (isSaved) next.delete(id);
        else next.add(id);
        return next;
      });
    } catch {
      /* ignore */
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (type !== "all") params.set("type", type);
    if (location.trim()) params.set("location", location.trim());
    navigate(`/opportunities?${params.toString()}`);
  }

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-inner">
          <p className="eyebrow">E ndërtuar për të rinjtë e Kosovës</p>
          <h1 className="hero-title">
            Gjej hapin tënd <span className="text-accent">tjetër.</span>
          </h1>
          <p className="hero-lead">
            Praktika, punë, trajnime dhe bursa — të gjitha në një vend. Pa zhurmë, pa rrëmujë.
            Vetëm mundësi reale për fillimin e karrierës tënde.
          </p>

          <form className="search-panel" onSubmit={handleSearch}>
            <div className="search-field search-field-main">
              <label htmlFor="q">Çfarë po kërkon?</label>
              <input
                id="q"
                type="text"
                placeholder="p.sh. Frontend, Marketing, Finance..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="search-field">
              <label htmlFor="type">Lloji</label>
              <select id="type" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="all">Të gjitha</option>
                <option value="internship">Praktikë</option>
                <option value="job">Punë</option>
                <option value="training">Trajnim</option>
                <option value="scholarship">Bursë</option>
              </select>
            </div>
            <div className="search-field">
              <label htmlFor="loc">Qyteti</label>
              <input
                id="loc"
                type="text"
                list="home-city-options"
                placeholder="p.sh. Prishtinë, Prizren..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <datalist id="home-city-options">
                {cities.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <button type="submit" className="btn btn-primary btn-search">
              Kërko
            </button>
          </form>

          <div className="hero-stats">
            <div className="stat">
              <span className="stat-num">Fokus</span>
              <span className="stat-label">Early career & praktika</span>
            </div>
            <div className="stat">
              <span className="stat-num">Lokal</span>
              <span className="stat-label">Mundësi në të gjithë Kosovën</span>
            </div>
            <div className="stat">
              <span className="stat-num">Falas</span>
              <span className="stat-label">Për studentë dhe të rinj</span>
            </div>
          </div>
        </div>
        <div className="hero-decor" aria-hidden="true">
          <div className="hero-circle hero-circle-1" />
          <div className="hero-circle hero-circle-2" />
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Eksploro</p>
            <h2 className="section-title">Kategoritë</h2>
          </div>
        </div>
        <div className="category-grid">
          {categories.map((c) => (
            <Link key={c.key} to={`/opportunities?type=${c.key}`} className="category-card">
              <h3>{c.label}</h3>
              <p>{c.desc}</p>
              <span className="category-arrow">Shiko →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section section-alt">
        <div className="section-head section-head-row">
          <div>
            <p className="eyebrow">Më të rejat</p>
            <h2 className="section-title">Mundësi të publikuara së fundmi</h2>
            <p className="section-sub">Zbulo oportunitetet më të reja për karrierën tënde.</p>
          </div>
          <Link to="/opportunities" className="btn btn-outline">Shiko të gjitha</Link>
        </div>

        {latest.length === 0 ? (
          <p className="empty-note">Ende nuk ka mundësi të publikuara.</p>
        ) : (
          <div className="cards-grid">
            {latest.map((item) => (
              <OpportunityCard
                key={item.id}
                item={item}
                saved={savedIds.has(item.id)}
                onToggleSave={toggleSave}
                showSave={user?.role === "student"}
              />
            ))}
          </div>
        )}
      </section>

      <section className="section why-section">
        <div className="section-head">
          <p className="eyebrow">Pse CareerKos?</p>
          <h2 className="section-title">Ndryshe nga platformat e tjera</h2>
        </div>
        <div className="why-grid">
          <div className="why-card">
            <h3>Fokus te fillestarët</h3>
            <p>Praktika, trainee dhe pozita entry-level — jo vetëm senior roles që s’përputhen me ty.</p>
          </div>
          <div className="why-card">
            <h3>Vetëm Kosovë</h3>
            <p>Mundësi lokale në Prishtinë, Prizren, Pejë, Gjakovë e më gjerë — filtruara për ty.</p>
          </div>
          <div className="why-card">
            <h3>Pa zhurmë</h3>
            <p>Jo feed social i pafund. Vetëm njoftime të qarta me afate, kritere dhe kompani reale.</p>
          </div>
          <div className="why-card">
            <h3>Një hap afër</h3>
            <p>Ruaj mundësitë, apliko lehtë dhe ndiq aplikimet e tua në një vend.</p>
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <div className="cta-inner">
          <h2>Gati për hapin tjetër?</h2>
          <p>Krijo llogarinë tënde falas dhe fillo të zbuloosh mundësi që të përshtaten.</p>
          <div className="cta-actions">
            <Link to="/register" className="btn btn-primary">Krijo llogari</Link>
            <Link to="/opportunities" className="btn btn-outline-light">Shfleto mundësitë</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
