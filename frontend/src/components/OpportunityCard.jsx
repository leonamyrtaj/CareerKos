import { Link } from "react-router-dom";

const typeLabels = {
  job: "Punë",
  internship: "Praktikë",
  training: "Trajnim",
  scholarship: "Bursë",
  volunteer: "Vullnetarizëm",
};

const typeColors = {
  job: "tag-blue",
  internship: "tag-green",
  training: "tag-amber",
  scholarship: "tag-purple",
  volunteer: "tag-rose",
};

export function formatDate(d) {
  if (!d) return null;
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return d;
  return date.toLocaleDateString("sq-AL", { day: "2-digit", month: "short", year: "numeric" });
}

export default function OpportunityCard({ item, saved, onToggleSave, showSave = false }) {
  return (
    <article className="opp-card">
      <div className="opp-card-top">
        <span className={`tag ${typeColors[item.type] || "tag-blue"}`}>
          {typeLabels[item.type] || item.type}
        </span>
        {showSave && (
          <button
            className={`save-btn ${saved ? "saved" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              onToggleSave?.(item.id);
            }}
            aria-label={saved ? "Hiq nga të ruajturat" : "Ruaj"}
            title={saved ? "Hiq nga të ruajturat" : "Ruaj"}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
              <path d="M12 21s-7.5-4.35-10.2-8.7C.33 9.96 1.02 7.2 2.88 5.34A5.4 5.4 0 0 1 12 6.24a5.4 5.4 0 0 1 9.12-.9c1.86 1.86 2.55 4.62 1.08 6.96C19.5 16.65 12 21 12 21Z" />
            </svg>
          </button>
        )}
      </div>

      <Link to={`/opportunities/${item.id}`} className="opp-card-link">
        <h3 className="opp-title">{item.title}</h3>
        <p className="opp-company">{item.company}</p>
      </Link>

      <p className="opp-desc">
        {item.description?.length > 120 ? item.description.slice(0, 120) + "…" : item.description}
      </p>

      <div className="opp-meta">
        <span className="meta-item">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.7"/></svg>
          {item.location}
        </span>
        {item.deadline && (
          <span className="meta-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
            Afati: {formatDate(item.deadline)}
          </span>
        )}
      </div>

      <div className="opp-card-footer">
        {item.salary ? <span className="opp-salary">{item.salary}</span> : <span />}
        <Link to={`/opportunities/${item.id}`} className="opp-more">
          Shiko detajet
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14m-6-5 5 5-5 5"/></svg>
        </Link>
      </div>
    </article>
  );
}
