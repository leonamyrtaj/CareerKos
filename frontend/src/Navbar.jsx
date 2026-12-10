
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        Career<span>Kos</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/jobs">Jobs</NavLink>
        <NavLink to="/internships">Internships</NavLink>
        <NavLink to="/trainings">Trainings</NavLink>
        <NavLink to="/scholarships">Scholarships</NavLink>
        <NavLink to="/saved">Saved</NavLink>
      </div>

      <div className="nav-buttons">
        <Link to="/login" className="login-btn">Login</Link>
        <Link to="/register" className="register-btn">
          Sign Up
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
