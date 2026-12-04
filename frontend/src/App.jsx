
import { Routes, Route } from 'react-router-dom';
import Login from './pages/auth/Login';
import './App.css';
import Home from './pages/customer/Home';
import Dashboard from './pages/admin/Dashboard';
import ProtectedRoute from './routes/ProtectedRoute';
import CustomerLayout from './components/layout/CustomerLayout';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Customer routes */}
      <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
        <Route element={<CustomerLayout />}>
            <Route path="/" element={<Home />} />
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
