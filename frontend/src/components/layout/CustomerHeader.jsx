import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut } from 'lucide-react';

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
    <header>
      <div>
        <Link to="/">
          <h2>Computer Store</h2>
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
        </nav>

        <div>
          <button type="button" aria-label="Shopping cart">
            <ShoppingCart size={20} />
          </button>

          {roles.includes('ADMIN') && (
            <button onClick={() => navigate('/admin')}>
              Admin Dashboard
            </button>
          )}

          <button onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default CustomerHeader;