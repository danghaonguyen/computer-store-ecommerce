
import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../stores/authStore';

function ProtectedRoute({ allowedRoles }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const roles = useAuthStore((state) => state.roles);

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.some((role) => roles.includes(role))) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
