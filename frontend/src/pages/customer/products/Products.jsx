
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  ArrowUpDown,
  Monitor,
  ShoppingBag,
  X,
} from 'lucide-react';

import productService from '../../../services/customer/productService';
import categoryService from '../../../services/customer/categoryService';
import brandService from '../../../services/customer/brandService';

import './Products.css';

const ITEMS_PER_PAGE = 6;

const PRICE_RANGES = [
  { value: 'under-100', label: 'Under $100' },
  { value: '100-500', label: '$100 - $500' },
  { value: '500-1000', label: '$500 - $1,000' },
  { value: 'above-1000', label: 'Above $1,000' },
];

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategoryId = searchParams.get('category_id') || '';
  const selectedBrandId = searchParams.get('brand_id') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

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

  useEffect(() => {
    const fetchCatalogs = async () => {
      const [categoryResult, brandResult] = await Promise.allSettled([
        categoryService.getCategories(),
        brandService.getBrands(),
      ]);

      if (categoryResult.status === 'fulfilled') {
        setCategories(categoryResult.value);
      }

      if (brandResult.status === 'fulfilled') {
        setBrands(brandResult.value);
      }
    };

    fetchCatalogs();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategoryId, selectedBrandId]);

  const selectedCategory = categories.find(
    (category) => String(category.id) === selectedCategoryId
  );

  const selectedBrand = brands.find(
    (brand) => String(brand.id) === selectedBrandId
  );

  const updateCatalogFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);

    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }

    setSearchParams(nextParams);
    setCurrentPage(1);
  };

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
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategoryId) {
      result = result.filter(
        (product) =>
          String(product.category_id) === selectedCategoryId
      );
    }

    if (selectedBrandId) {
      result = result.filter(
        (product) =>
          String(product.brand_id) === selectedBrandId
      );
    }

    const keyword = searchTerm.trim().toLowerCase();

    if (keyword) {
      result = result.filter((product) =>
        product.name.toLowerCase().includes(keyword)
      );
    }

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
  }, [
    products,
    selectedCategoryId,
    selectedBrandId,
    searchTerm,
    selectedPriceRanges,
    sortBy,
  ]);

  const totalPages = Math.ceil(
    filteredProducts.length / ITEMS_PER_PAGE
  );

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const activeFilters = [
    ...(selectedCategoryId
      ? [{
          key: 'category_id',
          label: selectedCategory?.name || 'Category',
        }]
      : []),
    ...(selectedBrandId
      ? [{
          key: 'brand_id',
          label: selectedBrand?.name || 'Brand',
        }]
      : []),
    ...(searchTerm.trim()
      ? [{
          key: 'search',
          label: `Search: ${searchTerm.trim()}`,
        }]
      : []),
    ...PRICE_RANGES
      .filter((range) => selectedPriceRanges.includes(range.value))
      .map((range) => ({
        key: range.value,
        label: range.label,
      })),
  ];

  const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

  return (
    <div className="products-page">
      <div className="products-container">

        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Products</span>
        </div>

        <div className="products-layout">

          {/* Sidebar */}
          <aside className="products-filter">
            <div className="filter-header">
              <div>
                <SlidersHorizontal size={19} />
                <h2>Filters</h2>
              </div>

              <button
                type="button"
                className="clear-filters"
                onClick={handleClearFilters}
              >
                Clear all
              </button>
            </div>

            {/* Search */}
            <div className="filter-group">
              <h3>Search Products</h3>

              <div className="filter-search">
                <Search size={17} />

                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(event) => {
                    setSearchTerm(event.target.value);
                    setCurrentPage(1);
                  }}
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setCurrentPage(1);
                    }}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Categories */}
            <div className="filter-group">
              <h3>Categories</h3>

              <div className="filter-options">
                {categories.map((category) => (
                  <label
                    className="filter-option"
                    key={category.id}
                  >
                    <input
                      type="radio"
                      name="category"
                      checked={
                        selectedCategoryId === String(category.id)
                      }
                      onChange={() =>
                        updateCatalogFilter(
                          'category_id',
                          selectedCategoryId === String(category.id)
                            ? ''
                            : String(category.id)
                        )
                      }
                    />

                    <span>{category.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Brands */}
            <div className="filter-group">
              <h3>Brands</h3>

              <div className="filter-options">
                {brands.map((brand) => (
                  <label
                    className="filter-option"
                    key={brand.id}
                  >
                    <input
                      type="radio"
                      name="brand"
                      checked={
                        selectedBrandId === String(brand.id)
                      }
                      onChange={() =>
                        updateCatalogFilter(
                          'brand_id',
                          selectedBrandId === String(brand.id)
                            ? ''
                            : String(brand.id)
                        )
                      }
                    />

                    <span>{brand.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="filter-group">
              <h3>Price Range</h3>

              <div className="filter-options">
                {PRICE_RANGES.map((range) => (
                  <label
                    className="filter-option"
                    key={range.value}
                  >
                    <input
                      type="checkbox"
                      checked={selectedPriceRanges.includes(range.value)}
                      onChange={() =>
                        handlePriceRangeChange(range.value)
                      }
                    />

                    <span>{range.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="products-content">

            <div className="products-content-heading">
              <div>
                <h2>All Products</h2>
                <p>
                  Browse our computer components and accessories.
                </p>
              </div>
            </div>

            {/* Active Filters */}
            {activeFilters.length > 0 && (
              <div className="active-filters">
                <span className="active-filters-label">
                  Active filters:
                </span>

                {activeFilters.map((filter) => (
                  <button
                    type="button"
                    className="active-filter-tag"
                    key={filter.key}
                    onClick={() => {
                      if (filter.key === 'search') {
                        setSearchTerm('');
                      } else if (
                        PRICE_RANGES.some(
                          (range) => range.value === filter.key
                        )
                      ) {
                        setSelectedPriceRanges((prev) =>
                          prev.filter((item) => item !== filter.key)
                        );
                      } else {
                        updateCatalogFilter(filter.key, '');
                      }

                      setCurrentPage(1);
                    }}
                  >
                    {filter.label}
                    <X size={13} />
                  </button>
                ))}
              </div>
            )}

            {/* Toolbar */}
            <div className="products-toolbar">
              <div className="products-result-count">
                <span>
                  {filteredProducts.length}
                </span>
                {' '}products found
              </div>

              <div className="products-sort">
                <ArrowUpDown size={16} />

                <select
                  value={sortBy}
                  onChange={(event) => {
                    setSortBy(event.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="default">Default Sorting</option>
                  <option value="price-low">
                    Price: Low to High
                  </option>
                  <option value="price-high">
                    Price: High to Low
                  </option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {/* Product Grid */}
            <div className="products-grid">
              {isLoading ? (
                <div className="products-message">
                  Loading products...
                </div>
              ) : error ? (
                <div className="products-message products-error">
                  {error}
                </div>
              ) : paginatedProducts.length === 0 ? (
                <div className="products-empty">
                  <ShoppingBag size={38} />
                  <h3>No products found</h3>
                  <p>
                    Try changing your search or filter options.
                  </p>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                paginatedProducts.map((product) => {
                  const category = categories.find(
                    (item) => item.id === product.category_id
                  );

                  const brand = brands.find(
                    (item) => item.id === product.brand_id
                  );

                  // Lấy ảnh chính, nếu không có thì lấy ảnh đầu tiên.
                  const productImage =
                    product.images?.find((image) => image.is_primary) ||
                    product.images?.[0];

                  return (
                    <article
                      className="product-card"
                      key={product.id}
                    >
                      <Link
                        to={`/products/${product.id}`}
                        className="product-image-link"
                      >
                        <div className="product-image">
                          {productImage?.image_url ? (
                            <img
                              src={productImage.image_url}
                              alt={
                                productImage.alt_text || product.name
                              }
                              loading="lazy"
                            />
                          ) : (
                            <div className="product-image-placeholder">
                              <Monitor size={44} strokeWidth={1.4} />
                              <span>No image available</span>
                            </div>
                          )}

                          <span
                            className={`product-status ${
                              product.is_active
                                ? 'available'
                                : 'unavailable'
                            }`}
                          >
                            {product.is_active
                              ? 'Available'
                              : 'Unavailable'}
                          </span>
                        </div>
                      </Link>

                      <div className="product-card-body">
                        <div className="product-meta">
                          <span>
                            {category?.name || 'Components'}
                          </span>

                          {brand?.name && (
                            <>
                              <span className="product-meta-dot">•</span>
                              <span>{brand.name}</span>
                            </>
                          )}
                        </div>

                        <Link
                          to={`/products/${product.id}`}
                          className="product-name-link"
                        >
                          <h3>{product.name}</h3>
                        </Link>

                        <p className="product-description">
                          {product.description ||
                            'Discover this product and its specifications.'}
                        </p>

                        <div className="product-card-footer">
                          <div className="product-price">
                            {formatPrice(product.base_price)}
                          </div>

                          <Link
                            to={`/products/${product.id}`}
                            className="product-view-button"
                            aria-label={`View ${product.name}`}
                          >
                            <ChevronRight size={19} />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            {/* Pagination */}
            {!isLoading && !error && totalPages > 1 && (
              <div className="products-pagination">
                <button
                  type="button"
                  className="pagination-arrow"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>

                <div className="pagination-pages">
                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      type="button"
                      key={page}
                      className={
                        currentPage === page ? 'active' : ''
                      }
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="pagination-arrow"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.min(totalPages, prev + 1)
                    )
                  }
                >
                  Next
                  <ChevronRight size={18} />
                </button>
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}

export default Products;
