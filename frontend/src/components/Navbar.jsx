import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand" aria-label="CareerKos ballina">
          <span className="brand-mark">CK</span>
          <span className="brand-name">
            Career<span className="brand-accent">Kos</span>
          </span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>Ballina</NavLink>
          <NavLink to="/opportunities">Mundësitë</NavLink>
          {user?.role === "student" && <NavLink to="/saved">Të ruajtura</NavLink>}
          {user?.role === "student" && <NavLink to="/applications">Aplikimet</NavLink>}
          {(user?.role === "employer" || user?.role === "admin") && (
            <NavLink to="/dashboard">Paneli</NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {!user ? (
            <>
              <Link to="/login" className="btn btn-ghost">Kyçu</Link>
              <Link to="/register" className="btn btn-primary">Regjistrohu</Link>
            </>
          ) : (
            <div className="nav-user">
              <span className="user-pill" title={user.email}>
                <span className="user-dot" />
                {user.name.split(" ")[0]}
                <span className="user-role">{user.role}</span>
              </span>
              <button onClick={handleLogout} className="btn btn-ghost btn-small">
                Dil
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
