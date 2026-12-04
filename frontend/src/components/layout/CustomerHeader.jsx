
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut } from 'lucide-react';
import './CustomerHeader.css';
import useAuthStore from '../../stores/authStore';

function CustomerHeader() {
  const navigate = useNavigate();

  const roles = useAuthStore((state) => state.roles);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="customer-header">
      <div className="header-container">
        <Link to="/" className="header-brand">
          <h2>ARIOKA SHOP</h2>
        </Link>

        <nav className="header-nav">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/wishlist">My Wishlist</Link>
          <Link to="/profile">My Profile</Link>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="cart-button"
            aria-label="Shopping cart"
            onClick={() => navigate('/cart')}
          >
            <ShoppingCart size={20} />
          </button>

          {roles.includes('ADMIN') && (
            <button
              type="button"
              className="admin-button"
              onClick={() => navigate('/admin')}
            >
              Admin Dashboard
            </button>
          )}

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default CustomerHeader;
