
import { Link } from "react-router-dom";

const categories = [
  { name: "Jobs", icon: "💼", link: "/jobs" },
  { name: "Internships", icon: "🎓", link: "/internships" },
  { name: "Trainings", icon: "📚", link: "/trainings" },
  { name: "Scholarships", icon: "🏆", link: "/scholarships" }
];

function Categories() {
  return (
    <section className="categories section">
      <div className="section-heading">
        <span>EXPLORE</span>
        <h2>Explore Categories</h2>
        <p>Find the opportunity that matches your goals.</p>
      </div>

      <div className="category-grid">
        {categories.map((item) => (
          <Link
            to={item.link}
            className="category-card"
            key={item.name}
          >
            <div className="category-icon">{item.icon}</div>
            <h3>{item.name}</h3>
            <span>Explore opportunities →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default Categories;
6