import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';

const Dashboard = lazy(() => import('../pages/Dashboard'));
const MailTemplate = lazy(() => import('../pages/MailTemplate'));
const ResumeManagement = lazy(() => import('../pages/ResumeManagement'));
const SendMail = lazy(() => import('../pages/SendMail'));
const EmailHistory = lazy(() => import('../pages/EmailHistory'));
const Settings = lazy(() => import('../pages/Settings'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#2878ED] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
        <Route path="/template" element={<Suspense fallback={<PageLoader />}><MailTemplate /></Suspense>} />
        <Route path="/resume" element={<Suspense fallback={<PageLoader />}><ResumeManagement /></Suspense>} />
        <Route path="/send" element={<Suspense fallback={<PageLoader />}><SendMail /></Suspense>} />
        <Route path="/history" element={<Suspense fallback={<PageLoader />}><EmailHistory /></Suspense>} />
        <Route path="/settings" element={<Suspense fallback={<PageLoader />}><Settings /></Suspense>} />
      </Route>
    </Routes>
  );
}
