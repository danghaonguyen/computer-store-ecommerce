
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import productService from '../../services/productService';
import './Products.css';

const ITEMS_PER_PAGE = 6;

const PRICE_RANGES = [
  { value: 'under-100', label: 'Under $100' },
  { value: '100-500', label: '$100 - $500' },
  { value: '500-1000', label: '$500 - $1,000' },
  { value: 'above-1000', label: 'Above $1,000' },
];

function Products() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriceRanges, setSelectedPriceRanges] = useState([]);
  const [sortBy, setSortBy] = useState('default');
  const [currentPage, setCurrentPage] = useState(1);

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

  const handlePriceRangeChange = (range) => {
    setSelectedPriceRanges((prev) =>
      prev.includes(range)
        ? prev.filter((item) => item !== range)
        : [...prev, range]
    );
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedPriceRanges([]);
    setSortBy('default');
    setCurrentPage(1);
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search by product name
    const keyword = searchTerm.trim().toLowerCase();

    if (keyword) {
      result = result.filter((product) =>
        product.name.toLowerCase().includes(keyword)
      );
    }

    // Filter by price range
    if (selectedPriceRanges.length > 0) {
      result = result.filter((product) => {
        const price = Number(product.base_price);

        return selectedPriceRanges.some((range) => {
          switch (range) {
            case 'under-100':
              return price < 100;

            case '100-500':
              return price >= 100 && price <= 500;

            case '500-1000':
              return price > 500 && price <= 1000;

            case 'above-1000':
              return price > 1000;

            default:
              return false;
          }
        });
      });
    }

    // Sort products
    switch (sortBy) {
      case 'price-low':
        result.sort(
          (a, b) => Number(a.base_price) - Number(b.base_price)
        );
        break;

      case 'price-high':
        result.sort(
          (a, b) => Number(b.base_price) - Number(a.base_price)
        );
        break;

      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      default:
        break;
    }

    return result;
  }, [products, searchTerm, selectedPriceRanges, sortBy]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const activeFilters = [
    ...(searchTerm.trim()
      ? [`Search: "${searchTerm.trim()}"`]
      : []),
    ...PRICE_RANGES
      .filter((range) => selectedPriceRanges.includes(range.value))
      .map((range) => range.label),
  ];

  return (
    <div className="products-page">
      <div className="breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Products</span>
      </div>

      <h1>Our Products</h1>

      <div className="products-layout">
        <aside className="products-filter">
          <h2>Filters</h2>

          <button
            type="button"
            className="clear-filters"
            onClick={handleClearFilters}
          >
            Clear Filters
          </button>

          {/* Search */}
          <div className="filter-group">
            <h3>Search Products</h3>

            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Price Range */}
          <div className="filter-group">
            <h3>Price Range</h3>

            {PRICE_RANGES.map((range) => (
              <label key={range.value}>
                <input
                  type="checkbox"
                  checked={selectedPriceRanges.includes(range.value)}
                  onChange={() => handlePriceRangeChange(range.value)}
                />
                {range.label}
              </label>
            ))}
          </div>
        </aside>

        <main className="products-content">
          <h2>All Products</h2>
          <p>Browse our computer components and accessories.</p>

          {/* Active Filters */}
          <div className="active-filters">
            <span>Active Filters:</span>

            {activeFilters.length > 0 ? (
              activeFilters.map((filter) => (
                <span className="active-filter-tag" key={filter}>
                  {filter}
                </span>
              ))
            ) : (
              <span className="active-filter-tag">None</span>
            )}
          </div>

          {/* Toolbar */}
          <div className="products-toolbar">
            <p>
              Showing {filteredProducts.length} products
            </p>

            <select
              className="sort-select"
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="default">Default Sorting</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name</option>
            </select>
          </div>

          {/* Product Grid */}
          <div className="products-grid">
            {isLoading ? (
              <p>Loading products...</p>
            ) : error ? (
              <p>{error}</p>
            ) : paginatedProducts.length === 0 ? (
              <p className="products-empty">
                No products found.
              </p>
            ) : (
              paginatedProducts.map((product) => (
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

                  <p>
                    ${Number(product.base_price).toFixed(2)}
                  </p>

                  <div className="product-stock in-stock">
                    In Stock
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          {!isLoading && !error && totalPages > 1 && (
            <div className="products-pagination">
              <button
                type="button"
                className="pagination-prev"
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((prev) => Math.max(1, prev - 1))
                }
              >
                Previous
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  type="button"
                  key={page}
                  className={currentPage === page ? 'active' : ''}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                className="pagination-next"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(totalPages, prev + 1)
                  )
                }
              >
                Next
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Products;
