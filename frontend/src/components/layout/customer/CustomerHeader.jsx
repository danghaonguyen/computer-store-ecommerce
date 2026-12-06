
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  ShoppingCart,
  LogOut,
  UserRound,
  ChevronDown,
  Package,
  Heart,
  Bell,
  LayoutDashboard,
  Star,
} from 'lucide-react';

import useAuthStore from '../../../stores/authStore';
import categoryService from '../../../services/customer/categoryService';
import brandService from '../../../services/customer/brandService';

import './CustomerHeader.css';

function CustomerHeader() {
  const navigate = useNavigate();

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const roles = useAuthStore((state) => state.roles);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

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

  const username =
    user?.username ||
    user?.full_name ||
    user?.email ||
    'My Account';

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate('/');
  };

  const handleCatalogSelect = (type, id) => {
    const queryParam =
      type === 'category' ? 'category_id' : 'brand_id';

    navigate(`/products?${queryParam}=${id}`);
    setActiveDropdown(null);
  };

  const toggleDropdown = (dropdown) => {
    setActiveDropdown((current) =>
      current === dropdown ? null : dropdown
    );
  };

  return (
    <header className="customer-header">
      <div className="header-container">

        {/* Brand */}
        <Link to="/" className="header-brand">
          <h2>COMPUTER STORE</h2>
        </Link>

        {/* Navigation */}
        <nav className="header-nav">
          <Link to="/" className="nav-link">
            Home
          </Link>

          <Link
            to="/products"
            className="nav-link"
            onClick={() => setActiveDropdown(null)}
          >
            Products
          </Link>

          {/* Categories Dropdown */}
          <div className="nav-dropdown">
            <button
              type="button"
              className={`nav-dropdown-toggle ${
                activeDropdown === 'categories' ? 'active' : ''
              }`}
              onClick={() => toggleDropdown('categories')}
              aria-expanded={activeDropdown === 'categories'}
            >
              Categories
              <ChevronDown
                size={15}
                className={
                  activeDropdown === 'categories' ? 'rotate' : ''
                }
              />
            </button>

            {activeDropdown === 'categories' && (
              <div className="catalog-dropdown">
                <Link
                  to="/products"
                  onClick={() => setActiveDropdown(null)}
                >
                  All Categories
                </Link>

                {categories.length > 0 ? (
                  categories.map((category) => (
                    <button
                      type="button"
                      key={category.id}
                      onClick={() =>
                        handleCatalogSelect('category', category.id)
                      }
                    >
                      {category.name}
                    </button>
                  ))
                ) : (
                  <span className="catalog-empty">
                    No categories available.
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Brands Dropdown */}
          <div className="nav-dropdown">
            <button
              type="button"
              className={`nav-dropdown-toggle ${
                activeDropdown === 'brands' ? 'active' : ''
              }`}
              onClick={() => toggleDropdown('brands')}
              aria-expanded={activeDropdown === 'brands'}
            >
              Brands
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
                  onClick={() => setActiveDropdown(null)}
                >
                  All Brands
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
                    No brands available.
                  </span>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Actions */}
        <div className="header-actions">

          {isAuthenticated ? (
            <>
              {/* Cart */}
              <button
                type="button"
                className="cart-button"
                aria-label="Shopping cart"
                onClick={() => navigate('/cart')}
              >
                <ShoppingCart size={20} />
              </button>

              {/* Notifications */}
              <button
                type="button"
                className="notification-button"
                aria-label="Notifications"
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
                          {user?.email || 'Welcome back!'}
                        </span>
                      </div>

                      <div className="dropdown-divider" />

                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          navigate('/profile');
                        }}
                      >
                        <UserRound size={17} />
                        My Profile
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          navigate('/orders');
                        }}
                      >
                        <Package size={17} />
                        My Orders
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          navigate('/wishlist');
                        }}
                      >
                        <Heart size={17} />
                        My Wishlist
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          navigate('/my-reviews');
                        }}
                      >
                        <Star size={17} />
                        My Reviews
                      </button>

                      <div className="dropdown-divider" />

                      <button
                        type="button"
                        className="dropdown-logout"
                        onClick={handleLogout}
                      >
                        <LogOut size={17} />
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="auth-actions">
              <Link to="/login" className="login-button">
                Login
              </Link>

              <Link to="/register" className="register-button">
                Register
              </Link>
            </div>
          )}

        </div>
      </div>
    </header>
  );
}

export default CustomerHeader;
