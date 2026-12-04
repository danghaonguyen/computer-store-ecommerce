import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';
import './Home.css';

function Home() {
  return (
    <div>
      <section className="hero">
        <div className="hero-content">
          <p className="subtitle">WELCOME TO COMPUTER STORE</p>

          <h1>Build Your Dream PC</h1>

          <p>
            Discover high-quality computer components
            and accessories for your perfect setup.
          </p>

          <button type="button">
            Shop Now
          </button>
        </div>

        <div className="hero-image">
          <img
            src="/images/hero-pc.jpg"
            alt="Gaming PC"
          />
        </div>
      </section>

      <section className="categories">
        <h2>Shop by Category</h2>
        <p>Explore our computer components</p>

        <div className="category-list">
          <div className="category-card">
            <h3>CPU</h3>
          </div>

          <div className="category-card">
            <h3>GPU</h3>
          </div>

          <div className="category-card">
            <h3>RAM</h3>
          </div>

          <div className="category-card">
            <h3>Motherboard</h3>
          </div>

          <div className="category-card">
            <h3>Storage</h3>
          </div>

          <div className="category-card">
            <h3>Power Supply</h3>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;