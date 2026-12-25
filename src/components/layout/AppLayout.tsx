import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { SmtpSetupWizard } from '../smtp/SmtpSetupWizard';
import { useAuth } from '../../context/AuthContext';
import { useEffect } from 'react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, smtpStatus, smtpWizardOpen, openSmtpWizard, closeSmtpWizard } = useAuth();
  const location = useLocation();
  const isJobAutomation = location.pathname.startsWith('/job-automation');

  useEffect(() => {
    if (user?.role === 'User' && smtpStatus && (!smtpStatus.isConfigured || smtpStatus.requiresReauthentication)) {
      openSmtpWizard();
    }
  }, [user, smtpStatus, openSmtpWizard]);

  useBodyScrollLock(mobileOpen);

  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileOpen]);

  return (
    <div className="flex h-dvh min-h-0 bg-[#0B1529] overflow-hidden">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed(c => !c)}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className="min-w-0 flex-1 overflow-y-auto overscroll-y-contain">
          {isJobAutomation ? (
            <Outlet />
          ) : (
            <div className="p-4 lg:p-6">
              <Outlet />
            </div>
          )}
        </main>
      </div>
      <SmtpSetupWizard open={smtpWizardOpen} onClose={closeSmtpWizard} />
    </div>
  );
}
