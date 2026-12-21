import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES, ROLE_HOME_ROUTES } from '../utils/constants';
import ProtectedRoute from './ProtectedRoute';
import AppShell from '../components/layout/AppShell';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import MyComplaintsPage from '../pages/resident/MyComplaintsPage';
import NewComplaintPage from '../pages/resident/NewComplaintPage';
import AssignmentsPage from '../pages/staff/AssignmentsPage';
import DashboardPage from '../pages/admin/DashboardPage';
import AllComplaintsPage from '../pages/admin/AllComplaintsPage';
import ForbiddenPage from '../pages/shared/ForbiddenPage';
import NotFoundPage from '../pages/shared/NotFoundPage';
import ComplaintDetailPage from '../pages/shared/ComplaintDetailPage';

function HomeRedirect() {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME_ROUTES[user?.role] || '/login'} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Authenticated routes inside the AppShell */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          {/* Resident routes */}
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

          {/* Staff routes */}
          <Route
            path="/assignments"
            element={
              <ProtectedRoute allowedRoles={[ROLES.STAFF]}>
                <AssignmentsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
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

          {/* Shared detail route (API scopes access by role/ownership) */}
          <Route path="/complaints/:id" element={<ComplaintDetailPage />} />

          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
