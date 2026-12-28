import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullPageLoader } from '../components/common/PageState.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { getRoleHomePath, normalizeRole } from '../utils/roles.js';

export function RootRedirect() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <FullPageLoader label="Checking your session..." />;
  }

  return <Navigate to={user ? getRoleHomePath(user) : '/login'} replace />;
}

export function ProtectedRoute() {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <FullPageLoader label="Checking your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <FullPageLoader label="Checking your session..." />;
  }

  if (user) {
    return <Navigate to={getRoleHomePath(user)} replace />;
  }

  return <Outlet />;
}

export function RoleRoute({ roles }) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <FullPageLoader label="Checking your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const role = normalizeRole(user);

  if (!roles.includes(role)) {
    return <Navigate to={getRoleHomePath(role)} replace />;
  }

  return <Outlet />;
}
