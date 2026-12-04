import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

import productService from '../../services/productService';
import './Products.css';


function Products() {

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getProducts();
        setProducts(data);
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
            <p>Showing {products.length} products</p>

            <select className="sort-select">
              <option value="default">Default Sorting</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name</option>
            </select>
          </div>

          <div className="products-grid">
            {isLoading ? (
              <p>Loading products...</p>
            ) : error ? (
              <p>{error}</p>
            ) : products.length === 0 ? (
              <p>No products available.</p>
            ) : (
              products.map((product) => (
                <div className="product-card" key={product.id}>
                  <Link
                    to={`/products/${product.id}`}
                    className="product-detail-link"
                  >
                    <h3>{product.name}</h3>
                  </Link>

                  <p className="product-description">
                    {product.description || 'No description available.'}
                  </p>

                  <p>${Number(product.base_price).toFixed(2)}</p>

                  <div className="product-stock in-stock">
                    In Stock
                  </div>
                </div>
              ))
            )}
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