import { Link } from "react-router-dom";

const categories = [
  { name: "Electronics", description: "Tech for everyday life", symbol: "⌘" },
  { name: "Fashion", description: "Your style, your statement", symbol: "◇" },
  { name: "Gaming", description: "Keep you inner child alive", symbol: "⌂" },
  { name: "Accessories", description: "The finishing touches", symbol: "◈" },
];

const CategoriesSection = () => (
  <section className="ck-categories" id="categories">
    <div className="ck-section-heading">
      <div>
        <p className="ck-eyebrow">A WORLD OF GOOD FINDS</p>
        <h2>
          What are you <span>into?</span>
        </h2>
      </div>

      <Link to="/products" className="ck-text-link">
        {" "}
        Explore all products ↗
      </Link>
    </div>

    <div className="ck-category-grid">
      {categories.map((category, index) => (
        <Link
          key={category.name}
          to={`/products?category=${encodeURIComponent(category.name)}`}
          className={`ck-category-card ck-category-${index + 1}`}
        >
          <span className="ck-category-number">ㅤ</span>
          <span className="ck-category-symbol" aria-hidden="true">
            {category.symbol}
          </span>

          <div>
            <h3>{category.name}</h3>
            <p>{category.description}</p>
          </div>

          <span className="ck-category-arrow" aria-hidden="true">
            ↗
          </span>
        </Link>
      ))}
    </div>
  </section>
);

export default CategoriesSection;
