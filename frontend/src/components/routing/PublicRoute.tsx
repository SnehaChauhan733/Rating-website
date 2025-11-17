import { Navigate, Outlet } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../../state/AuthContext';

interface PublicRouteProps {
  redirectTo?: string;
  fallback?: ReactNode;
}

export const PublicRoute = ({
  redirectTo = '/',
  fallback,
}: PublicRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return fallback ?? null;
  }

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};

