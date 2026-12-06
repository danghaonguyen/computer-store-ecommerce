
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Package,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Truck,
  Headphones,
} from 'lucide-react';

import productService from '../../../services/customer/productService';
import categoryService from '../../../services/customer/categoryService';
import brandService from '../../../services/customer/brandService';

import './Home.css';

const MAX_PRODUCTS = 4;

// Image component with fallback icon
function ImageWithFallback({
  src,
  alt,
  className,
  iconSize = 30,
  badge,
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  return (
    <div className={`${className} ${!src || hasError ? 'image-fallback' : ''}`}>
      {badge && (
        <span className="product-image-badge">
          {badge}
        </span>
      )}

      {!src || hasError ? (
        <Package size={iconSize} strokeWidth={1.5} />
      ) : (
        <img
          src={src}
          alt={alt || 'Product image'}
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(price) || 0);
};

// Get primary product image, otherwise use the first image by sort_order
function getProductImage(product) {
  const images = [...(product.images || [])];

  if (images.length === 0) {
    return null;
  }

  const primaryImage = images.find(
    (image) => image.is_primary && image.image_url
  );

  if (primaryImage) {
    return primaryImage;
  }

  return images
    .filter((image) => image.image_url)
    .sort((a, b) => {
      return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    })[0] || null;
}

function HomeProductCard({ product }) {
  const productImage = getProductImage(product);

  return (
    <Link
      to={`/products/${product.id}`}
      className="home-product-card"
    >
      <ImageWithFallback
        src={productImage?.image_url}
        alt={productImage?.alt_text || product.name}
        className="home-product-image"
        iconSize={62}
        badge="Computer Component"
      />

      <div className="home-product-info">
        <h3>{product.name}</h3>

        <p>
          {product.description || 'No description available.'}
        </p>

        <div className="home-product-bottom">
          <span className="home-product-price">
            {formatPrice(product.base_price)}
          </span>

          <span className="product-arrow">
            <ArrowRight size={17} />
          </span>
        </div>
      </div>
    </Link>
  );
}

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [isBrandsLoading, setIsBrandsLoading] = useState(true);

  const [error, setError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [brandError, setBrandError] = useState('');

  // Fetch products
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

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryService.getCategories();
        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        setCategoryError(
          err.response?.data?.detail || 'Failed to load categories.'
        );
      } finally {
        setIsCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Fetch brands
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const data = await brandService.getBrands();
        setBrands(Array.isArray(data) ? data : []);
      } catch (err) {
        setBrandError(
          err.response?.data?.detail || 'Failed to load brands.'
        );
      } finally {
        setIsBrandsLoading(false);
      }
    };

    fetchBrands();
  }, []);

  // Featured products
  const featuredProducts = useMemo(() => {
    return products.slice(0, MAX_PRODUCTS);
  }, [products]);

  // Latest products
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

  // Reusable product section
  const renderProductSection = (items) => {
    if (isLoading) {
      return (
        <p className="home-products-message">
          Loading products...
        </p>
      );
    }

    if (error) {
      return (
        <p className="home-products-message error">
          {error}
        </p>
      );
    }

    if (items.length === 0) {
      return (
        <p className="home-products-message">
          No products available.
        </p>
      );
    }

    return (
      <div className="home-product-list">
        {items.map((product) => (
          <HomeProductCard
            key={product.id}
            product={product}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="home-page">

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            YOUR PC BUILDING DESTINATION
          </span>

          <h1>
            Build Your
            <span> Dream PC.</span>
          </h1>

          <p className="hero-description">
            Discover high-quality computer components and
            accessories. Everything you need to create your
            perfect setup starts here.
          </p>

          <div className="hero-actions">
            <Link to="/products" className="hero-shop-button">
              Shop Now
              <ArrowRight size={18} />
            </Link>

            <Link to="/products" className="hero-explore-link">
              Explore Products
              <ChevronRight size={17} />
            </Link>
          </div>

          <div className="hero-features">
            <div>
              <ShieldCheck size={19} />
              <span>Quality Products</span>
            </div>

            <div>
              <Truck size={19} />
              <span>Convenient Shopping</span>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="/images/banner-pc.png"
            alt="Gaming PC setup"
          />
        </div>

        <div className="hero-decoration" />
      </section>

      {/* Categories */}
      <section className="categories home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              FIND YOUR COMPONENTS
            </span>
            <h2>Shop by Category</h2>
            <p>Explore our computer hardware collection.</p>
          </div>

          <Link to="/products" className="section-view-all">
            View All Products
            <ArrowRight size={17} />
          </Link>
        </div>

        {isCategoriesLoading ? (
          <p className="home-products-message">
            Loading categories...
          </p>
        ) : categoryError ? (
          <p className="home-products-message error">
            {categoryError}
          </p>
        ) : categories.length === 0 ? (
          <p className="home-products-message">
            No categories available.
          </p>
        ) : (
          <div className="category-list">
            {categories.map((category) => (
              <Link
                to={`/products?category_id=${category.id}`}
                className="category-card"
                key={category.id}
              >
                <ImageWithFallback
                  src={category.image_url}
                  alt={category.name}
                  className="category-icon"
                  iconSize={30}
                />

                <div className="category-info">
                  <h3>{category.name}</h3>
                  <p>
                    {category.description || 'Explore products'}
                  </p>
                </div>

                <ChevronRight
                  size={19}
                  className="category-arrow"
                />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Brands */}
      <section className="home-brands home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              OUR PARTNERS
            </span>
            <h2>Shop by Brand</h2>
            <p>Explore products from popular brands.</p>
          </div>

          <Link to="/products" className="section-view-all">
            View All Products
            <ArrowRight size={17} />
          </Link>
        </div>

        {isBrandsLoading ? (
          <p className="home-products-message">
            Loading brands...
          </p>
        ) : brandError ? (
          <p className="home-products-message error">
            {brandError}
          </p>
        ) : brands.length === 0 ? (
          <p className="home-products-message">
            No brands available.
          </p>
        ) : (
          <div className="brand-list">
            {brands.map((brand) => (
              <Link
                to={`/products?brand_id=${brand.id}`}
                className="brand-card"
                key={brand.id}
              >
                <ImageWithFallback
                  src={brand.logo_url}
                  alt={brand.name}
                  className="brand-image"
                  iconSize={34}
                />

                <h3>{brand.name}</h3>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="featured-products home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              HANDPICKED FOR YOU
            </span>
            <h2>Featured Products</h2>
            <p>Discover products selected from our collection.</p>
          </div>

          <Link to="/products" className="section-view-all">
            View All Products
            <ArrowRight size={17} />
          </Link>
        </div>

        {renderProductSection(featuredProducts)}
      </section>

      {/* Benefits */}
      <section className="home-benefits">
        <div className="benefit-item">
          <div className="benefit-icon">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h3>Quality Components</h3>
            <p>Explore computer hardware for your setup.</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">
            <Truck size={25} />
          </div>

          <div>
            <h3>Easy Shopping</h3>
            <p>A convenient way to find your PC components.</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">
            <Headphones size={25} />
          </div>

          <div>
            <h3>Customer Support</h3>
            <p>We're here to help with your shopping experience.</p>
          </div>
        </div>
      </section>

      {/* Latest Products */}
      <section className="latest-products home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              JUST ARRIVED
            </span>
            <h2>Latest Products</h2>
            <p>Check out the newest additions to our store.</p>
          </div>

          <Link to="/products" className="section-view-all">
            View All Products
            <ArrowRight size={17} />
          </Link>
        </div>

        {renderProductSection(latestProducts)}
      </section>

      {/* CTA */}
      <section className="cta-banner">
        <div className="cta-content">
          <span className="section-eyebrow">
            START YOUR BUILD
          </span>

          <h2>
            Ready to Build Your
            <span> Dream PC?</span>
          </h2>

          <p>
            Find the components you need and bring your ideal
            computer setup to life.
          </p>

          <Link to="/products" className="cta-shop-button">
            Explore Products
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </div>
  );
}

export default Home;
