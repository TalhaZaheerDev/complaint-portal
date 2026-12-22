import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PAGE_TITLES, ROLES, ROLE_HOME_ROUTES } from '../utils/constants';
import ProtectedRoute from './ProtectedRoute';
import AppShell from '../components/layout/AppShell';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import MyComplaintsPage from '../pages/resident/MyComplaintsPage';
import NewComplaintPage from '../pages/resident/NewComplaintPage';
import AssignmentsPage from '../pages/staff/AssignmentsPage';
import DashboardPage from '../pages/admin/DashboardPage';
import AllComplaintsPage from '../pages/admin/AllComplaintsPage';
import StaffPage from '../pages/admin/StaffPage';
import SettingsPage from '../pages/admin/SettingsPage';
import ComplaintDetailPage from '../pages/shared/ComplaintDetailPage';
import ForbiddenPage from '../pages/shared/ForbiddenPage';
import NotFoundPage from '../pages/shared/NotFoundPage';

function HomeRedirect() {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME_ROUTES[user?.role] || '/login'} replace />;
}

function getDocumentTitle(pathname) {
  if (PAGE_TITLES[pathname]) return `${PAGE_TITLES[pathname]} — MaintainHub`;
  if (pathname === '/login') return 'Sign in — MaintainHub';
  if (pathname === '/register') return 'Create Account — MaintainHub';
  if (pathname === '/403') return 'Access Denied — MaintainHub';
  if (/^\/complaints\/\d+$/.test(pathname)) return 'Complaint Details — MaintainHub';
  return 'MaintainHub';
}

export default function AppRoutes() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = getDocumentTitle(pathname);
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          {/* Resident */}
          <Route
            path="/my-complaints"
            element={
              <ProtectedRoute allowedRoles={[ROLES.RESIDENT]}>
                <MyComplaintsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaints/new"
            element={
              <ProtectedRoute allowedRoles={[ROLES.RESIDENT]}>
                <NewComplaintPage />
              </ProtectedRoute>
            }
          />

          {/* Staff */}
          <Route
            path="/assignments"
            element={
              <ProtectedRoute allowedRoles={[ROLES.STAFF]}>
                <AssignmentsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaints"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <AllComplaintsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <StaffPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <SettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Shared detail view */}
          <Route path="/complaints/:id" element={<ComplaintDetailPage />} />

          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
