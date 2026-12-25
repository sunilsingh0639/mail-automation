import React, { Suspense, lazy } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { AdminLayout } from '../components/admin/AdminLayout';
import { useAuth } from '../context/AuthContext';

const Dashboard = lazy(() => import('../pages/Dashboard'));
const MailTemplate = lazy(() => import('../pages/MailTemplate'));
const ResumeManagement = lazy(() => import('../pages/ResumeManagement'));
const SendMail = lazy(() => import('../pages/SendMail'));
const EmailHistory = lazy(() => import('../pages/EmailHistory'));
const Settings = lazy(() => import('../pages/Settings'));
const Login = lazy(() => import('../pages/Login'));
const ChangePassword = lazy(() => import('../pages/ChangePassword'));

const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const UserManagement = lazy(() => import('../pages/admin/UserManagement'));
const UserDetails = lazy(() => import('../pages/admin/UserDetails'));
const AdminEmailHistory = lazy(() => import('../pages/admin/AdminEmailHistory'));
const AdminActivityLogs = lazy(() => import('../pages/admin/AdminActivityLogs'));
const AdminSettings = lazy(() => import('../pages/admin/AdminSettings'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#2878ED] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function wrap(Component: React.LazyExoticComponent<() => React.JSX.Element>) {
  return <Suspense fallback={<PageLoader />}><Component /></Suspense>;
}

/** Guard: must be authenticated */
function RequireAuth() {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/** Guard: must be SuperAdmin */
function RequireAdmin() {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role !== 'SuperAdmin') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

/** Guard: must be regular User */
function RequireUser() {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role === 'SuperAdmin') return <Navigate to="/admin/dashboard" replace />;
  // Force password change
  if (user.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }
  return <Outlet />;
}

export function AppRouter() {
  const { user, isLoading } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route
        path="/login"
        element={
          isLoading ? <PageLoader /> :
          user
            ? user.role === 'SuperAdmin'
              ? <Navigate to="/admin/dashboard" replace />
              : <Navigate to="/dashboard" replace />
            : <Suspense fallback={<PageLoader />}><Login /></Suspense>
        }
      />

      {/* Force password change (authenticated, any role) */}
      <Route element={<RequireAuth />}>
        <Route path="/change-password" element={wrap(ChangePassword)} />
      </Route>

      {/* Normal user routes */}
      <Route element={<RequireUser />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={wrap(Dashboard)} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/template" element={wrap(MailTemplate)} />
          <Route path="/resume" element={wrap(ResumeManagement)} />
          <Route path="/send" element={wrap(SendMail)} />
          <Route path="/history" element={wrap(EmailHistory)} />
          <Route path="/settings" element={wrap(Settings)} />
        </Route>
      </Route>

      {/* Super Admin routes */}
      <Route element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={wrap(AdminDashboard)} />
          <Route path="/admin/users" element={wrap(UserManagement)} />
          <Route path="/admin/users/:id" element={wrap(UserDetails)} />
          <Route path="/admin/email-history" element={wrap(AdminEmailHistory)} />
          <Route path="/admin/activity-logs" element={wrap(AdminActivityLogs)} />
          <Route path="/admin/settings" element={wrap(AdminSettings)} />
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={
        isLoading ? <PageLoader /> :
        !user ? <Navigate to="/login" replace /> :
        user.role === 'SuperAdmin' ? <Navigate to="/admin/dashboard" replace /> :
        <Navigate to="/dashboard" replace />
      } />
    </Routes>
  );
}
