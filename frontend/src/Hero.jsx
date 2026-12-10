
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Hero() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/jobs?q=${encodeURIComponent(search)}`);
  }

  return (
    <section className="hero">
      <div className="hero-content">
        <span className="hero-label">
          YOUR FUTURE STARTS HERE
        </span>

        <h1>
          Discover Opportunities.
          <br />
          <span>Build Your Future.</span>
        </h1>

        <p>
          Find jobs, internships, trainings and scholarships
          all in one place in Kosovo.
        </p>

        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search opportunities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit">Search</button>
        </form>

        <div className="hero-info">
          <span>✓ Find opportunities</span>
          <span>✓ Build your career</span>
        </div>
      </div>
    </section>
  );
}

export default Hero;
