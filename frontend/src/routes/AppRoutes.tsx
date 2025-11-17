import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Suspense } from 'react';
import { ProtectedRoute } from '../components/routing/ProtectedRoute';
import { PublicRoute } from '../components/routing/PublicRoute';
import { FullPageSpinner } from '../components/feedback/FullPageSpinner';
import { LoginPage } from '../screens/auth/LoginPage';
import { SignupPage } from '../screens/auth/SignupPage';
import { StoresPage } from '../screens/stores/StoresPage';
import { AdminDashboardPage } from '../screens/admin/AdminDashboardPage';
import { OwnerDashboardPage } from '../screens/owner/OwnerDashboardPage';
import { useAuth } from '../state/AuthContext';
import { AppLayout } from '../components/layout/AppLayout';
import { NotFoundPage } from '../screens/misc/NotFoundPage';

const AppShell = () => (
  <AppLayout>
    <Outlet />
  </AppLayout>
);

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  if (user.role === 'store_owner') {
    return <Navigate to="/owner" replace />;
  }
  return <Navigate to="/stores" replace />;
};

export const AppRoutes = () => (
  <Suspense fallback={<FullPageSpinner />}>
    <Routes>
      <Route element={<PublicRoute fallback={<FullPageSpinner />} />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>

      <Route
        element={<ProtectedRoute fallback={<FullPageSpinner />} />}
      >
        <Route element={<AppShell />}>
          <Route index element={<RoleRedirect />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route
            path="/admin"
            element={<ProtectedRoute allowedRoles={['admin']} />}
          >
            <Route index element={<AdminDashboardPage />} />
          </Route>
          <Route
            path="/owner"
            element={<ProtectedRoute allowedRoles={['store_owner']} />}
          >
            <Route index element={<OwnerDashboardPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Suspense>
);

