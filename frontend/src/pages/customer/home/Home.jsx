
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

// Component hiển thị hình ảnh, tự động thay bằng icon nếu ảnh bị lỗi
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
          alt={alt || 'Hình ảnh sản phẩm'}
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}

// Định dạng giá tiền Việt Nam
const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(price) || 0);
};

// Lấy hình ảnh chính của sản phẩm, nếu không có thì lấy ảnh theo thứ tự sắp xếp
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

// Thẻ sản phẩm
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
        badge="Linh kiện máy tính"
      />

      <div className="home-product-info">
        <h3>{product.name}</h3>

        <p>
          {product.description || 'Chưa có mô tả cho sản phẩm này.'}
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

  // Lấy danh sách sản phẩm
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

  // Lấy danh sách danh mục
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryService.getCategories();
        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        setCategoryError(
          err.response?.data?.detail || 'Không thể tải danh sách danh mục.'
        );
      } finally {
        setIsCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Lấy danh sách thương hiệu
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const data = await brandService.getBrands();
        setBrands(Array.isArray(data) ? data : []);
      } catch (err) {
        setBrandError(
          err.response?.data?.detail || 'Không thể tải danh sách thương hiệu.'
        );
      } finally {
        setIsBrandsLoading(false);
      }
    };

    fetchBrands();
  }, []);

  // Chỉ lấy danh mục gốc (parent_id = null)
  const rootCategories = useMemo(() => {
    return categories.filter(
      (category) => category.parent_id === null
    );
  }, [categories]);

  // Danh sách sản phẩm nổi bật
  const featuredProducts = useMemo(() => {
    return products.slice(0, MAX_PRODUCTS);
  }, [products]);

  // Danh sách sản phẩm mới nhất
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

  // Hàm hiển thị danh sách sản phẩm dùng chung
  const renderProductSection = (items) => {
    if (isLoading) {
      return (
        <p className="home-products-message">
          Đang tải danh sách sản phẩm...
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
          Hiện chưa có sản phẩm nào.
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

      {/* Banner chính */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            ĐIỂM ĐẾN DÀNH CHO NHỮNG NGƯỜI ĐAM MÊ PC
          </span>

          <h1>
            Xây dựng
            <span> PC trong mơ.</span>
          </h1>

          <p className="hero-description">
            Khám phá các linh kiện máy tính và phụ kiện chất lượng.
            Mọi thứ bạn cần để xây dựng bộ PC hoàn hảo đều có tại đây.
          </p>

          <div className="hero-actions">
            <Link to="/products" className="hero-shop-button">
              Mua sắm ngay
              <ArrowRight size={18} />
            </Link>

            <Link to="/products" className="hero-explore-link">
              Khám phá sản phẩm
              <ChevronRight size={17} />
            </Link>
          </div>

          <div className="hero-features">
            <div>
              <ShieldCheck size={19} />
              <span>Sản phẩm chất lượng</span>
            </div>

            <div>
              <Truck size={19} />
              <span>Mua sắm tiện lợi</span>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="/images/banner-pc.png"
            alt="Bộ máy tính gaming"
          />
        </div>

        <div className="hero-decoration" />
      </section>

      {/* Danh mục gốc */}
      <section className="categories home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              TÌM KIẾM LINH KIỆN BẠN CẦN
            </span>
            <h2>Mua sắm theo danh mục</h2>
            <p>Khám phá các danh mục sản phẩm chính.</p>
          </div>

          <Link to="/products" className="section-view-all">
            Xem tất cả sản phẩm
            <ArrowRight size={17} />
          </Link>
        </div>

        {isCategoriesLoading ? (
          <p className="home-products-message">
            Đang tải danh mục...
          </p>
        ) : categoryError ? (
          <p className="home-products-message error">
            {categoryError}
          </p>
        ) : rootCategories.length === 0 ? (
          <p className="home-products-message">
            Hiện chưa có danh mục nào.
          </p>
        ) : (
          <div className="category-list">
            {rootCategories.map((category) => (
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
                    {category.description || 'Khám phá các sản phẩm'}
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

      {/* Thương hiệu */}
      <section className="home-brands home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              ĐỐI TÁC CỦA CHÚNG TÔI
            </span>
            <h2>Mua sắm theo thương hiệu</h2>
            <p>Khám phá sản phẩm từ các thương hiệu nổi tiếng.</p>
          </div>

          <Link to="/products" className="section-view-all">
            Xem tất cả sản phẩm
            <ArrowRight size={17} />
          </Link>
        </div>

        {isBrandsLoading ? (
          <p className="home-products-message">
            Đang tải thương hiệu...
          </p>
        ) : brandError ? (
          <p className="home-products-message error">
            {brandError}
          </p>
        ) : brands.length === 0 ? (
          <p className="home-products-message">
            Hiện chưa có thương hiệu nào.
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

      {/* Sản phẩm nổi bật */}
      <section className="featured-products home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              ĐƯỢC LỰA CHỌN DÀNH RIÊNG CHO BẠN
            </span>
            <h2>Sản phẩm nổi bật</h2>
            <p>Khám phá những sản phẩm tiêu biểu trong cửa hàng.</p>
          </div>

          <Link to="/products" className="section-view-all">
            Xem tất cả sản phẩm
            <ArrowRight size={17} />
          </Link>
        </div>

        {renderProductSection(featuredProducts)}
      </section>

      {/* Lợi ích khi mua sắm */}
      <section className="home-benefits">
        <div className="benefit-item">
          <div className="benefit-icon">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h3>Linh kiện chất lượng</h3>
            <p>Khám phá các linh kiện máy tính phù hợp với nhu cầu của bạn.</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">
            <Truck size={25} />
          </div>

          <div>
            <h3>Mua sắm tiện lợi</h3>
            <p>Dễ dàng tìm kiếm và lựa chọn linh kiện máy tính.</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">
            <Headphones size={25} />
          </div>

          <div>
            <h3>Hỗ trợ khách hàng</h3>
            <p>Luôn sẵn sàng hỗ trợ trong quá trình mua sắm của bạn.</p>
          </div>
        </div>
      </section>

      {/* Sản phẩm mới nhất */}
      <section className="latest-products home-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              SẢN PHẨM VỪA CẬP NHẬT
            </span>
            <h2>Sản phẩm mới nhất</h2>
            <p>Cập nhật những sản phẩm mới được thêm vào cửa hàng.</p>
          </div>

          <Link to="/products" className="section-view-all">
            Xem tất cả sản phẩm
            <ArrowRight size={17} />
          </Link>
        </div>

        {renderProductSection(latestProducts)}
      </section>

      {/* Banner kêu gọi mua sắm */}
      <section className="cta-banner">
        <div className="cta-content">
          <span className="section-eyebrow">
            BẮT ĐẦU XÂY DỰNG PC CỦA BẠN
          </span>

          <h2>
            Sẵn sàng xây dựng
            <span> PC trong mơ?</span>
          </h2>

          <p>
            Tìm kiếm những linh kiện phù hợp và hiện thực hóa
            bộ máy tính mà bạn mong muốn.
          </p>

          <Link to="/products" className="cta-shop-button">
            Khám phá sản phẩm
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </div>
  );
}

export default Home;
