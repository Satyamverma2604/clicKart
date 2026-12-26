import Header from "../components/common/Header/Header";
import Footer from "../components/common/Footer/Footer";
import HeroSection from "../components/common/Home/HeroSection";
import CategoriesSection from "../components/common/Home/CategoriesSection";
import FeaturedSection from "../components/common/Home/FeaturedSection";
import "./Home.css";

const Home = () => {
  return (
    <div className="ck-home">
      <Header />

      <main>
        <HeroSection />

        <section className="ck-benefits">
          <div>Curated finds</div>
          <div>Simple shopping</div>
          <div>Secure payments</div>
          <div>Made for you</div>
        </section>

        <CategoriesSection />
        <FeaturedSection />
      </main>

      <Footer />
    </div>
  );
};

export default Home;
