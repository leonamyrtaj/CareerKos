import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { formatDate } from "../components/OpportunityCard.jsx";

const statusLabels = {
  pending: "Në pritje",
  review: "Në shqyrtim",
  accepted: "Pranuar",
  rejected: "Refuzuar",
};

const statusClass = {
  pending: "status-pending",
  review: "status-review",
  accepted: "status-accepted",
  rejected: "status-rejected",
};

const typeLabels = { job: "Punë", internship: "Praktikë", training: "Trajnim", scholarship: "Bursë", volunteer: "Vullnetarizëm" };

export default function MyApplications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/applications/mine")
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <p className="eyebrow">Llogaria ime</p>
        <h1 className="page-title">Aplikimet e mia</h1>
        <p className="page-sub">Ndiq statusin e aplikimeve që ke dërguar.</p>
      </div>

      {loading ? (
        <p className="empty-note">Duke u ngarkuar...</p>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <h3>Nuk ke asnjë aplikim ende</h3>
          <p>Kur të aplikosh në një mundësi, do ta shohësh këtu.</p>
          <Link to="/opportunities" className="btn btn-primary">Gjej mundësi</Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Pozita</th>
                <th>Kompania</th>
                <th>Lloji</th>
                <th>Data e aplikimit</th>
                <th>Statusi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td>
                    <Link to={`/opportunities/${a.opportunity_id}`} className="table-link">
                      {a.title}
                    </Link>
                  </td>
                  <td>{a.company}</td>
                  <td>{typeLabels[a.type] || a.type}</td>
                  <td>{formatDate(a.created_at)}</td>
                  <td>
                    <span className={`status-badge ${statusClass[a.status] || ""}`}>
                      {statusLabels[a.status] || a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
