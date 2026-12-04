import { Heart } from 'lucide-react';
import './Products.css';
import { Link } from 'react-router-dom';


function Products() {
  return (
    <div className="products-page">

      <div className="breadcrumb">
        <span>Home</span>
        <span>/</span>
        <span>Products</span>
      </div>

      <h1>Our Products</h1>

      <div className="products-layout">
        <aside className="products-filter">
          <h2>Filters</h2>
          <button type="button" className="clear-filters">
            Clear Filters
          </button>

          {/* Search */}
          <div className="filter-group">
            <h3>Search Products</h3>

            <input
              type="text"
              placeholder="Search products..."
            />
          </div>

          {/* Category */}
          <div className="filter-group">
            <h3>Category</h3>

            <label>
              <input type="checkbox" />
              CPU
            </label>

            <label>
              <input type="checkbox" />
              GPU
            </label>

            <label>
              <input type="checkbox" />
              RAM
            </label>

            <label>
              <input type="checkbox" />
              Motherboard
            </label>

            <label>
              <input type="checkbox" />
              Storage
            </label>

            <label>
              <input type="checkbox" />
              Power Supply
            </label>
          </div>
          <div className="filter-group">
            <h3>Price Range</h3>

            <label>
              <input type="checkbox" />
              Under $100
            </label>

            <label>
              <input type="checkbox" />
              $100 - $500
            </label>

            <label>
              <input type="checkbox" />
              $500 - $1,000
            </label>

            <label>
              <input type="checkbox" />
              Above $1,000
            </label>
          </div>
        </aside>


        <main className="products-content">
          <h2>All Products</h2>
          <p>Browse our computer components and accessories.</p>

          <div className="active-filters">
            <span>Active Filters:</span>
            <span className="active-filter-tag">None</span>
          </div>

          <div className="products-toolbar">
            <p>Showing {4} products</p>

            <select className="sort-select">
              <option value="default">Default Sorting</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name</option>
            </select>
          </div>

          <div className="products-grid">
            <div className="product-card">
              <div className="product-image">
                <span className="product-badge">Best Seller</span>

                <button type="button" className="wishlist-button">
                  <Heart size={18} />
                </button>

                <img src="/images/products/cpu.png" alt="Intel Core i7" />
              </div>
              <Link to="/products/1" className="product-detail-link">
                <h3>Intel Core i7</h3>
              </Link>

              <p className="product-description">
                High-performance processor for gaming and multitasking.
              </p>

              <p>$350</p>

              <div className="product-stock in-stock">
                In Stock
              </div>

              <button type="button">Add to Cart</button>
              <button type="button" className="quick-view-button">
                Quick View
              </button>
              <div className="product-rating">
                <span className="rating-stars">★★★★★</span>
                <span className="rating-score">4.8</span>
              </div>
            </div>

            <div className="product-card">
              <img src="/images/products/gpu.png" alt="NVIDIA RTX 4070" />
              <h3>NVIDIA RTX 4070</h3>
              <p>$599</p>
            </div>

            <div className="product-card">
              <img src="/images/products/ram.png" alt="Corsair Vengeance 16GB" />
              <h3>Corsair Vengeance 16GB</h3>
              <p>$80</p>
            </div>

            <div className="product-card">
              <img src="/images/products/ssd.png" alt="Samsung 990 PRO 1TB" />
              <h3>Samsung 990 PRO 1TB</h3>
              <p>$120</p>
            </div>
          </div>
          <div className="products-pagination">
            <button type="button" className="pagination-prev" disabled>
              Previous
            </button>

            <button type="button" className="active">
              1
            </button>

            <button type="button">
              2
            </button>

            <button type="button">
              3
            </button>

            <button type="button" className="pagination-next">
              Next
            </button>
          </div>
        </main>


      </div>
    </div>
  );
}

export default Products;