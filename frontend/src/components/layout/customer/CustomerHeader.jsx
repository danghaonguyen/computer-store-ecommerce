
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  ShoppingCart,
  LogOut,
  UserRound,
  ChevronDown,
  Package,
  Bell,
  Heart,
  LayoutDashboard,
  Star,
} from 'lucide-react';

import useAuthStore from '../../../stores/authStore';
import categoryService from '../../../services/customer/categoryService';
import brandService from '../../../services/customer/brandService';

import './CustomerHeader.css';

function CustomerHeader() {
  const navigate = useNavigate();

  // Authentication
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const roles = useAuthStore((state) => state.roles);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  // Dropdown states
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);

  // Catalog data
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  // Fetch catalog data
  useEffect(() => {
    const fetchCatalogs = async () => {
      try {
        const [categoryData, brandData] = await Promise.all([
          categoryService.getCategories(),
          brandService.getBrands(),
        ]);

        setCategories(categoryData);
        setBrands(brandData);
      } catch (error) {
        console.error('Failed to load catalog data:', error);
      }
    };

    fetchCatalogs();
  }, []);

  // Root categories
  const rootCategories = categories.filter(
    (category) => category.parent_id == null
  );

  // Get child categories
  const getChildCategories = (parentId) => {
    return categories.filter(
      (category) =>
        category.parent_id != null &&
        String(category.parent_id) === String(parentId)
    );
  };

  // Username
  const username =
    user?.username ||
    user?.full_name ||
    user?.email ||
    'Tài khoản của tôi';

  // Close catalog dropdown
  const closeCatalogDropdown = () => {
    setActiveDropdown(null);
    setActiveCategory(null);
  };

  // Toggle dropdown
  const toggleDropdown = (dropdown) => {
    setActiveDropdown((current) => {
      if (current === dropdown) {
        setActiveCategory(null);
        return null;
      }

      setActiveCategory(null);
      return dropdown;
    });
  };

  // Navigate to category or brand
  const handleCatalogSelect = (type, id) => {
    const queryParam =
      type === 'category' ? 'category_id' : 'brand_id';

    navigate(`/products?${queryParam}=${id}`);

    closeCatalogDropdown();
  };

  // Logout
  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="customer-header">
      <div className="header-container">

        {/* Brand */}
        <Link
          to="/"
          className="header-brand"
          onClick={closeCatalogDropdown}
        >
          <h2>COMPUTER STORE</h2>
        </Link>

        {/* Navigation */}
        <nav className="header-nav">

          {/* Home */}
          <Link
            to="/"
            className="nav-link"
            onClick={closeCatalogDropdown}
          >
            Trang chủ
          </Link>

          {/* Products */}
          <Link
            to="/products"
            className="nav-link"
            onClick={closeCatalogDropdown}
          >
            Sản phẩm
          </Link>

          {/* Categories */}
          <div className="nav-dropdown">

            <button
              type="button"
              className={`nav-dropdown-toggle ${
                activeDropdown === 'categories' ? 'active' : ''
              }`}
              onClick={() => toggleDropdown('categories')}
              aria-expanded={activeDropdown === 'categories'}
            >
              Danh mục

              <ChevronDown
                size={15}
                className={
                  activeDropdown === 'categories' ? 'rotate' : ''
                }
              />
            </button>

            {activeDropdown === 'categories' && (
              <div className="catalog-dropdown category-dropdown">

                {rootCategories.length > 0 ? (
                  rootCategories.map((category) => {
                    const children = getChildCategories(category.id);

                    return (
                      <div
                        key={category.id}
                        className="category-menu-item"
                        onMouseEnter={() =>
                          setActiveCategory(category.id)
                        }
                      >
                        {/* Parent Category */}
                        <button
                          type="button"
                          className="category-parent"
                          onClick={() =>
                            handleCatalogSelect(
                              'category',
                              category.id
                            )
                          }
                        >
                          {category.name}
                        </button>

                        {/* Child Categories */}
                        {children.length > 0 && (
                          <div
                            className={`category-submenu ${
                              String(activeCategory) ===
                              String(category.id)
                                ? 'show'
                                : ''
                            }`}
                          >
                            {children.map((child) => (
                              <button
                                type="button"
                                key={child.id}
                                onClick={() =>
                                  handleCatalogSelect(
                                    'category',
                                    child.id
                                  )
                                }
                              >
                                {child.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <span className="catalog-empty">
                    Chưa có danh mục nào.
                  </span>
                )}

              </div>
            )}
          </div>

          {/* Brands */}
          <div className="nav-dropdown">

            <button
              type="button"
              className={`nav-dropdown-toggle ${
                activeDropdown === 'brands' ? 'active' : ''
              }`}
              onClick={() => toggleDropdown('brands')}
              aria-expanded={activeDropdown === 'brands'}
            >
              Thương hiệu

              <ChevronDown
                size={15}
                className={
                  activeDropdown === 'brands' ? 'rotate' : ''
                }
              />
            </button>

            {activeDropdown === 'brands' && (
              <div className="catalog-dropdown">

                <Link
                  to="/products"
                  onClick={closeCatalogDropdown}
                >
                  Tất cả thương hiệu
                </Link>

                {brands.length > 0 ? (
                  brands.map((brand) => (
                    <button
                      type="button"
                      key={brand.id}
                      onClick={() =>
                        handleCatalogSelect('brand', brand.id)
                      }
                    >
                      {brand.name}
                    </button>
                  ))
                ) : (
                  <span className="catalog-empty">
                    Chưa có thương hiệu nào.
                  </span>
                )}

              </div>
            )}
          </div>

        </nav>

        {/* Header Actions */}
        <div className="header-actions">

          {isAuthenticated ? (
            <>
              {/* Cart */}
              <button
                type="button"
                className="cart-button"
                aria-label="Giỏ hàng"
                onClick={() => navigate('/cart')}
              >
                <ShoppingCart size={20} />
              </button>

              {/* Notifications */}
              <button
                type="button"
                className="notification-button"
                aria-label="Thông báo"
                onClick={() => navigate('/notifications')}
              >
                <Bell size={20} />
              </button>

              {/* Admin */}
              {roles.includes('ADMIN') && (
                <button
                  type="button"
                  className="admin-button"
                  onClick={() => navigate('/admin')}
                >
                  <LayoutDashboard size={17} />
                  <span>Admin</span>
                </button>
              )}

              {/* User Menu */}
              <div className="user-menu-wrapper">

                <button
                  type="button"
                  className={`user-menu-button ${
                    isMenuOpen ? 'active' : ''
                  }`}
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  aria-expanded={isMenuOpen}
                >
                  <span className="user-avatar">
                    <UserRound size={19} />
                  </span>

                  <span className="username">
                    {username}
                  </span>

                  <ChevronDown
                    size={16}
                    className={isMenuOpen ? 'rotate' : ''}
                  />
                </button>

                {isMenuOpen && (
                  <>
                    <div
                      className="menu-overlay"
                      onClick={() => setIsMenuOpen(false)}
                    />

                    <div className="user-dropdown">

                      <div className="dropdown-user-info">
                        <strong>{username}</strong>
                        <span>
                          {user?.email || 'Chào mừng bạn trở lại!'}
                        </span>
                      </div>

                      <div className="dropdown-divider" />

                      {/* Profile */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          navigate('/profile');
                        }}
                      >
                        <UserRound size={17} />
                        Hồ sơ cá nhân
                      </button>

                      {/* Orders */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          navigate('/orders');
                        }}
                      >
                        <Package size={17} />
                        Đơn hàng của tôi
                      </button>

                      {/* Wishlist */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          navigate('/wishlist');
                        }}
                      >
                        <Heart size={17} />
                        Sản phẩm yêu thích
                      </button>

                      {/* Reviews */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          navigate('/my-reviews');
                        }}
                      >
                        <Star size={17} />
                        Đánh giá của tôi
                      </button>

                      <div className="dropdown-divider" />

                      {/* Logout */}
                      <button
                        type="button"
                        className="dropdown-logout"
                        onClick={handleLogout}
                      >
                        <LogOut size={17} />
                        Đăng xuất
                      </button>

                    </div>
                  </>
                )}

              </div>
            </>
          ) : (
            <div className="auth-actions">

              <Link to="/login" className="login-button">
                Đăng nhập
              </Link>

              <Link to="/register" className="register-button">
                Đăng ký
              </Link>

            </div>
          )}

        </div>
      </div>
    </header>
  );
}

export default CustomerHeader;
