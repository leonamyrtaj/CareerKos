import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import OpportunityCard from "../components/OpportunityCard.jsx";

export default function Saved() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    api
      .get("/saved")
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleSave(id) {
    try {
      await api.del(`/saved/${id}`);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch {}
  }

  return (
    <div className="page">
      <div className="page-header">
        <p className="eyebrow">Llogaria ime</p>
        <h1 className="page-title">Mundësitë e ruajtura</h1>
        <p className="page-sub">Këtu i gjen mundësitë që ke ruajtur për t'u kthyer më vonë.</p>
      </div>

      {loading ? (
        <p className="empty-note">Duke u ngarkuar...</p>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <h3>Nuk ke asnjë mundësi të ruajtur</h3>
          <p>Shfleto mundësitë dhe ruaj ato që të interesojnë.</p>
          <Link to="/opportunities" className="btn btn-primary">Shfleto mundësitë</Link>
        </div>
      ) : (
        <div className="cards-grid">
          {items.map((item) => (
            <OpportunityCard
              key={item.id}
              item={item}
              saved={true}
              onToggleSave={toggleSave}
              showSave={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}
