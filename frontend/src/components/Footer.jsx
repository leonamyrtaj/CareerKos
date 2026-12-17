import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="brand-name">
            Career<span className="brand-accent">Kos</span>
          </div>
          <p className="footer-tagline">
            Platformë për studentët dhe të rinjtë e Kosovës që kërkojnë praktikë, punë dhe mundësi zhvillimi.
          </p>
        </div>
        <div className="footer-cols">
          <div className="footer-col">
            <h4>Platforma</h4>
            <Link to="/opportunities">Mundësitë</Link>
            <Link to="/opportunities?type=internship">Praktika</Link>
            <Link to="/opportunities?type=job">Punë</Link>
            <Link to="/opportunities?type=scholarship">Bursa</Link>
          </div>
          <div className="footer-col">
            <h4>Llogaria</h4>
            <Link to="/register">Regjistrohu</Link>
            <Link to="/login">Kyçu</Link>
            <Link to="/post">Publiko njoftim</Link>
          </div>
          <div className="footer-col">
            <h4>CareerKos</h4>
            <p className="footer-note">E ndërtuar me fokus te praktikat dhe karriera e hershme në Kosovë.</p>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} CareerKos. Të gjitha të drejtat e rezervuara.</span>
        <span className="footer-made">Bërë në Kosovë</span>
      </div>
    </footer>
  );
}
