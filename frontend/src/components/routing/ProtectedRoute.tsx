import { Navigate, Outlet } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../../state/AuthContext';
import type { UserRole } from '../../types';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  fallback?: ReactNode;
}

export const ProtectedRoute = ({
  allowedRoles,
  fallback,
}: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return fallback ?? null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

