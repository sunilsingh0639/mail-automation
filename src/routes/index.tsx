import React, { Suspense, lazy } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';

const Dashboard = lazy(() => import('../pages/Dashboard'));
const MailTemplate = lazy(() => import('../pages/MailTemplate'));
const ResumeManagement = lazy(() => import('../pages/ResumeManagement'));
const SendMail = lazy(() => import('../pages/SendMail'));
const EmailHistory = lazy(() => import('../pages/EmailHistory'));
const Settings = lazy(() => import('../pages/Settings'));
const Login = lazy(() => import('../pages/Login'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#2878ED] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export function AppRouter() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  return (
    <Routes>
      <Route
        path="/login"
        element={isLoading
          ? <PageLoader />
          : user
            ? <Navigate to="/" replace />
            : <Suspense fallback={<PageLoader />}><Login /></Suspense>}
      />
      <Route element={isLoading ? <PageLoader /> : user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
          <Route path="/template" element={<Suspense fallback={<PageLoader />}><MailTemplate /></Suspense>} />
          <Route path="/resume" element={<Suspense fallback={<PageLoader />}><ResumeManagement /></Suspense>} />
          <Route path="/send" element={<Suspense fallback={<PageLoader />}><SendMail /></Suspense>} />
          <Route path="/history" element={<Suspense fallback={<PageLoader />}><EmailHistory /></Suspense>} />
          <Route path="/settings" element={<Suspense fallback={<PageLoader />}><Settings /></Suspense>} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
