
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Cpu,
  Monitor,
  MemoryStick,
  CircuitBoard,
  HardDrive,
  Zap,
  Package,
} from 'lucide-react';

import productService from '../../services/productService';
import './Home.css';

const MAX_PRODUCTS = 4;

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(price));
};

function HomeProductCard({ product }) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="home-product-card"
    >
      <div className="home-product-image">
        <Package size={64} />
      </div>

      <h3>{product.name}</h3>

      <p>
        {product.description || 'No description available.'}
      </p>

      <span>{formatPrice(product.base_price)}</span>
    </Link>
  );
}

function Home() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getProducts();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.response?.data?.detail || 'Failed to load products.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const featuredProducts = useMemo(() => {
    return products.slice(0, MAX_PRODUCTS);
  }, [products]);

  const latestProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => {
        const dateA = new Date(a.created_at).getTime();
        const dateB = new Date(b.created_at).getTime();

        if (!Number.isNaN(dateA) && !Number.isNaN(dateB)) {
          return dateB - dateA;
        }

        return b.id - a.id;
      })
      .slice(0, MAX_PRODUCTS);
  }, [products]);

  const renderProductSection = (items) => {
    if (isLoading) {
      return <p className="home-products-message">Loading products...</p>;
    }

    if (error) {
      return <p className="home-products-message error">{error}</p>;
    }

    if (items.length === 0) {
      return <p className="home-products-message">No products available.</p>;
    }

    return (
      <div className="home-product-list">
        {items.map((product) => (
          <HomeProductCard key={product.id} product={product} />
        ))}
      </div>
    );
  };

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <p className="subtitle">WELCOME TO HAONGUYEN SHOP</p>

          <h1>Build Your Dream PC</h1>

          <p>
            Discover high-quality computer components
            and accessories for your perfect setup.
          </p>

          <Link to="/products" className="hero-shop-button">
            Shop Now
          </Link>
        </div>

        <div className="hero-image">
          <img src="/images/hero-pc.jpg" alt="Gaming PC" />
        </div>
      </section>

      <section className="categories">
        <h2>Shop by Category</h2>
        <p>Explore our computer components</p>

        <div className="category-list">
          <div className="category-card">
            <Cpu size={40} />
            <h3>CPU</h3>
          </div>

          <div className="category-card">
            <Monitor size={40} />
            <h3>GPU</h3>
          </div>

          <div className="category-card">
            <MemoryStick size={40} />
            <h3>RAM</h3>
          </div>

          <div className="category-card">
            <CircuitBoard size={40} />
            <h3>Motherboard</h3>
          </div>

          <div className="category-card">
            <HardDrive size={40} />
            <h3>Storage</h3>
          </div>

          <div className="category-card">
            <Zap size={40} />
            <h3>Power Supply</h3>
          </div>
        </div>
      </section>

      <section className="featured-products">
        <h2>Featured Products</h2>
        <p>Discover our handpicked products</p>

        {renderProductSection(featuredProducts)}
      </section>

      <section className="latest-products">
        <h2>Latest Products</h2>
        <p>Check out our newest arrivals</p>

        {renderProductSection(latestProducts)}
      </section>

      <section className="cta-banner">
        <h2>Ready to Build Your Dream PC?</h2>

        <p>
          Find everything you need to create your perfect setup.
        </p>

        <Link to="/products" className="cta-shop-button">
          Explore Products
        </Link>
      </section>
    </div>
  );
}

export default Home;
