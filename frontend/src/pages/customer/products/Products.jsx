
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
  ChevronDown,
} from 'lucide-react';

import productService from '../../../services/customer/productService';
import categoryService from '../../../services/customer/categoryService';
import brandService from '../../../services/customer/brandService';

import './Products.css';

const ITEMS_PER_PAGE = 6;

const PRICE_RANGES = [
  {
    value: '50-100',
    label: '50.000đ - 100.000đ',
    min: 50000,
    max: 100000,
  },
  {
    value: '100-200',
    label: '100.000đ - 200.000đ',
    min: 100000,
    max: 200000,
  },
  {
    value: '200-500',
    label: '200.000đ - 500.000đ',
    min: 200000,
    max: 500000,
  },
  {
    value: '600-1000',
    label: '600.000đ - 1.000.000đ',
    min: 600000,
    max: 1000000,
  },
  {
    value: '1500-above',
    label: 'Từ 1.500.000đ trở lên',
    min: 1500000,
    max: Infinity,
  },
];

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
};

// Lấy toàn bộ ID danh mục con và các cấp bên dưới của một danh mục.
function getCategoryAndDescendantIds(categoryId, categories) {
  const result = new Set([String(categoryId)]);

  const findChildren = (parentId) => {
    categories.forEach((category) => {
      if (
        category.parent_id != null &&
        String(category.parent_id) === String(parentId) &&
        !result.has(String(category.id))
      ) {
        result.add(String(category.id));
        findChildren(category.id);
      }
    });
  };

  findChildren(categoryId);

  return result;
}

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

  const [expandedCategoryId, setExpandedCategoryId] = useState(null);

  // Lấy danh sách sản phẩm.
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getProducts();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.response?.data?.detail || 'Không thể tải danh sách sản phẩm.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Lấy danh mục và thương hiệu.
  useEffect(() => {
    const fetchCatalogs = async () => {
      const [categoryResult, brandResult] = await Promise.allSettled([
        categoryService.getCategories(),
        brandService.getBrands(),
      ]);

      if (categoryResult.status === 'fulfilled') {
        setCategories(
          Array.isArray(categoryResult.value)
            ? categoryResult.value
            : []
        );
      }

      if (brandResult.status === 'fulfilled') {
        setBrands(
          Array.isArray(brandResult.value)
            ? brandResult.value
            : []
        );
      }
    };

    fetchCatalogs();
  }, []);

  // Chỉ lấy danh mục gốc.
  const rootCategories = useMemo(() => {
    return categories.filter(
      (category) => category.parent_id == null
    );
  }, [categories]);

  // Tìm danh mục và thương hiệu đang được chọn.
  const selectedCategory = categories.find(
    (category) => String(category.id) === selectedCategoryId
  );

  const selectedBrand = brands.find(
    (brand) => String(brand.id) === selectedBrandId
  );

  // Cập nhật bộ lọc trên URL.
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

  // Chọn hoặc bỏ chọn danh mục.
  const handleCategorySelect = (categoryId) => {
    updateCatalogFilter(
      'category_id',
      selectedCategoryId === String(categoryId)
        ? ''
        : String(categoryId)
    );
  };

  // Mở hoặc đóng danh mục con.
  const handleToggleCategory = (categoryId) => {
    setExpandedCategoryId((prev) =>
      String(prev) === String(categoryId)
        ? null
        : categoryId
    );
  };

  // Chọn hoặc bỏ chọn thương hiệu.
  const handleBrandSelect = (brandId) => {
    updateCatalogFilter(
      'brand_id',
      selectedBrandId === String(brandId)
        ? ''
        : String(brandId)
    );
  };

  // Chọn khoảng giá.
  const handlePriceRangeChange = (range) => {
    setSelectedPriceRanges((prev) =>
      prev.includes(range)
        ? prev.filter((item) => item !== range)
        : [...prev, range]
    );

    setCurrentPage(1);
  };

  // Xóa toàn bộ bộ lọc.
  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedPriceRanges([]);
    setSortBy('default');
    setExpandedCategoryId(null);
    setCurrentPage(1);
    setSearchParams({});
  };

  // Lọc và sắp xếp sản phẩm.
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategoryId) {
      const categoryIds = getCategoryAndDescendantIds(
        selectedCategoryId,
        categories
      );

      result = result.filter((product) =>
        categoryIds.has(String(product.category_id))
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
        (product.name || '').toLowerCase().includes(keyword)
      );
    }

    if (selectedPriceRanges.length > 0) {
      result = result.filter((product) => {
        const price = Number(product.base_price);

        return selectedPriceRanges.some((rangeValue) => {
          const range = PRICE_RANGES.find(
            (item) => item.value === rangeValue
          );

          if (!range) {
            return false;
          }

          if (range.max === Infinity) {
            return price >= range.min;
          }

          // Không tính trùng giá tại ranh giới giữa hai khoảng.
          return price >= range.min && price < range.max;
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
        result.sort((a, b) =>
          (a.name || '').localeCompare(b.name || '', 'vi')
        );
        break;

      default:
        break;
    }

    return result;
  }, [
    products,
    categories,
    selectedCategoryId,
    selectedBrandId,
    searchTerm,
    selectedPriceRanges,
    sortBy,
  ]);

  // Phân trang.
  const totalPages = Math.ceil(
    filteredProducts.length / ITEMS_PER_PAGE
  );

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Các bộ lọc đang được áp dụng.
  const activeFilters = [
    ...(selectedCategoryId
      ? [
          {
            key: 'category_id',
            label: selectedCategory?.name || 'Danh mục',
          },
        ]
      : []),

    ...(selectedBrandId
      ? [
          {
            key: 'brand_id',
            label: selectedBrand?.name || 'Thương hiệu',
          },
        ]
      : []),

    ...(searchTerm.trim()
      ? [
          {
            key: 'search',
            label: `Từ khóa: ${searchTerm.trim()}`,
          },
        ]
      : []),

    ...PRICE_RANGES
      .filter((range) =>
        selectedPriceRanges.includes(range.value)
      )
      .map((range) => ({
        key: range.value,
        label: range.label,
      })),
  ];

  return (
    <div className="products-page">
      <div className="products-container">

        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <span>Sản phẩm</span>
        </div>

        <div className="products-layout">

          {/* Sidebar */}
          <aside className="products-filter">
            <div className="filter-header">
              <div>
                <SlidersHorizontal size={19} />
                <h2>Bộ lọc sản phẩm</h2>
              </div>

              <button
                type="button"
                className="clear-filters"
                onClick={handleClearFilters}
              >
                Xóa tất cả
              </button>
            </div>

            {/* Tìm kiếm */}
            <div className="filter-group">
              <h3>Tìm kiếm sản phẩm</h3>

              <div className="filter-search">
                <Search size={17} />

                <input
                  type="text"
                  placeholder="Nhập tên sản phẩm..."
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
                    aria-label="Xóa từ khóa tìm kiếm"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Danh mục cha và danh mục con */}
            <div className="filter-group">
              <h3>Danh mục sản phẩm</h3>

              <div className="category-tree">

                <button
                  type="button"
                  className={`category-all ${
                    !selectedCategoryId ? 'active' : ''
                  }`}
                  onClick={() =>
                    updateCatalogFilter('category_id', '')
                  }
                >
                  Tất cả danh mục
                </button>

                {rootCategories.map((rootCategory) => {
                  const childCategories = categories.filter(
                    (category) =>
                      category.parent_id != null &&
                      String(category.parent_id) ===
                        String(rootCategory.id)
                  );

                  const isExpanded =
                    String(expandedCategoryId) ===
                      String(rootCategory.id) ||
                    childCategories.some(
                      (child) =>
                        String(child.id) === selectedCategoryId
                    );

                  const isRootSelected =
                    selectedCategoryId === String(rootCategory.id);

                  return (
                    <div
                      className="category-tree-item"
                      key={rootCategory.id}
                    >
                      <div
                        className={`category-root-row ${
                          isRootSelected ? 'active' : ''
                        }`}
                      >
                        <button
                          type="button"
                          className="category-root-select"
                          onClick={() =>
                            handleCategorySelect(rootCategory.id)
                          }
                        >
                          <span>{rootCategory.name}</span>
                        </button>

                        {childCategories.length > 0 && (
                          <button
                            type="button"
                            className={`category-expand ${
                              isExpanded ? 'expanded' : ''
                            }`}
                            onClick={() =>
                              handleToggleCategory(rootCategory.id)
                            }
                            aria-label={
                              isExpanded
                                ? 'Thu gọn danh mục con'
                                : 'Mở rộng danh mục con'
                            }
                            aria-expanded={isExpanded}
                          >
                            <ChevronDown size={16} />
                          </button>
                        )}
                      </div>

                      {childCategories.length > 0 && isExpanded && (
                        <div className="category-children">
                          {childCategories.map((child) => (
                            <button
                              type="button"
                              key={child.id}
                              className={`category-child ${
                                selectedCategoryId ===
                                String(child.id)
                                  ? 'active'
                                  : ''
                              }`}
                              onClick={() =>
                                handleCategorySelect(child.id)
                              }
                            >
                              <span className="category-child-dot" />
                              <span>{child.name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Thương hiệu */}
            <div className="filter-group">
              <h3>Thương hiệu</h3>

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
                      onChange={() => handleBrandSelect(brand.id)}
                    />

                    <span>{brand.name}</span>
                  </label>
                ))}
              </div>

              {brands.length === 0 && (
                <p className="filter-empty">
                  Chưa có thương hiệu nào.
                </p>
              )}
            </div>

            {/* Khoảng giá */}
            <div className="filter-group">
              <h3>Khoảng giá</h3>

              <div className="filter-options">
                {PRICE_RANGES.map((range) => (
                  <label
                    className="filter-option"
                    key={range.value}
                  >
                    <input
                      type="checkbox"
                      checked={selectedPriceRanges.includes(
                        range.value
                      )}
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

          {/* Nội dung sản phẩm */}
          <main className="products-content">

            <div className="products-content-heading">
              <div>
                <h2>
                  {selectedCategory?.name ||
                    selectedBrand?.name ||
                    'Tất cả sản phẩm'}
                </h2>

                <p>
                  Khám phá các linh kiện máy tính và phụ kiện phù hợp
                  với nhu cầu của bạn.
                </p>
              </div>
            </div>

            {/* Bộ lọc đang áp dụng */}
            {activeFilters.length > 0 && (
              <div className="active-filters">
                <span className="active-filters-label">
                  Đang lọc:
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
                          prev.filter(
                            (item) => item !== filter.key
                          )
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

            {/* Thanh công cụ */}
            <div className="products-toolbar">
              <div className="products-result-count">
                Tìm thấy <span>{filteredProducts.length}</span> sản phẩm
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
                  <option value="default">Sắp xếp mặc định</option>
                  <option value="price-low">
                    Giá: Thấp đến cao
                  </option>
                  <option value="price-high">
                    Giá: Cao đến thấp
                  </option>
                  <option value="name">Tên: A đến Z</option>
                </select>
              </div>
            </div>

            {/* Danh sách sản phẩm */}
            <div className="products-grid">
              {isLoading ? (
                <div className="products-message">
                  Đang tải danh sách sản phẩm...
                </div>
              ) : error ? (
                <div className="products-message products-error">
                  {error}
                </div>
              ) : paginatedProducts.length === 0 ? (
                <div className="products-empty">
                  <ShoppingBag size={38} />

                  <h3>Không tìm thấy sản phẩm</h3>

                  <p>
                    Hãy thử thay đổi từ khóa tìm kiếm hoặc bộ lọc.
                  </p>

                  <button
                    type="button"
                    onClick={handleClearFilters}
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              ) : (
                paginatedProducts.map((product) => {
                  const category = categories.find(
                    (item) =>
                      String(item.id) ===
                      String(product.category_id)
                  );

                  const brand = brands.find(
                    (item) =>
                      String(item.id) === String(product.brand_id)
                  );

                  const productImage =
                    product.images?.find(
                      (image) => image.is_primary && image.image_url
                    ) ||
                    product.images?.find((image) => image.image_url);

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
                              <Monitor
                                size={44}
                                strokeWidth={1.4}
                              />
                              <span>Chưa có hình ảnh</span>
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
                              ? 'Đang kinh doanh'
                              : 'Ngừng kinh doanh'}
                          </span>
                        </div>
                      </Link>

                      <div className="product-card-body">
                        <div className="product-meta">
                          <span>
                            {category?.name || 'Linh kiện máy tính'}
                          </span>

                          {brand?.name && (
                            <>
                              <span className="product-meta-dot">
                                •
                              </span>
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
                            'Khám phá thông tin và thông số kỹ thuật của sản phẩm.'}
                        </p>

                        <div className="product-card-footer">
                          <div className="product-price">
                            {formatPrice(product.base_price)}
                          </div>

                          <Link
                            to={`/products/${product.id}`}
                            className="product-view-button"
                            aria-label={`Xem ${product.name}`}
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

            {/* Phân trang */}
            {!isLoading && !error && totalPages > 1 && (
              <div className="products-pagination">
                <button
                  type="button"
                  className="pagination-arrow"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.max(1, prev - 1)
                    )
                  }
                >
                  <ChevronLeft size={18} />
                  Trước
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
                  Tiếp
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
