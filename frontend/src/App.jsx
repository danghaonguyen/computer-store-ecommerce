
import { Routes, Route } from 'react-router-dom';

import Login from './pages/auth/Login';
import Home from './pages/customer/Home';
import Products from './pages/customer/Products';
import ProductDetail from './pages/customer/ProductDetail';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';

import Dashboard from './pages/admin/Dashboard';

import ProtectedRoute from './routes/ProtectedRoute';
import CustomerLayout from './components/layout/CustomerLayout';

import OrderHistory from './pages/customer/OrderHistory';
import OrderDetail from './pages/customer/OrderDetail';

import Profile from './pages/customer/Profile';
import WishList from './pages/customer/WishList';

import './App.css';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Customer routes */}
      <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<OrderHistory />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/wishlist" element={<WishList />} />
        </Route>
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin" element={<Dashboard />} />
      </Route>
    </Routes>
  );
}

export default App;
