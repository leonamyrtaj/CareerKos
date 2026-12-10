
import Hero from "../components/Hero";
import Categories from "../components/Categories";
import OpportunityCard from "../components/OpportunityCard";
import opportunities from "../data/opportunities";
import { Link } from "react-router-dom";

function Home({ savedIds, onSave }) {
  return (
    <>
      <Hero />
      <Categories />

      <section className="section latest-section">
        <div className="section-heading">
          <span>NEW OPPORTUNITIES</span>
          <h2>Latest Opportunities</h2>
          <p>Discover the newest opportunities for your future.</p>
        </div>

        <div className="opportunity-grid">
          {opportunities.slice(0, 3).map((item) => (
            <OpportunityCard
              key={item.id}
              item={item}
              saved={savedIds.includes(item.id)}
              onSave={onSave}
            />
          ))}
        </div>

        <div className="center">
          <Link to="/jobs" className="more-btn">
            View All Opportunities →
          </Link>
        </div>
      </section>

      <section className="join-section">
        <h2>Your future starts with one opportunity.</h2>
        <p>Join CareerKos and discover your next step.</p>
        <Link to="/register">Get Started</Link>
      </section>
    </>
  );
}

export default Home;
