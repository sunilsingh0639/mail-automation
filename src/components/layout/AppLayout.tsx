import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { SmtpSetupWizard } from '../smtp/SmtpSetupWizard';
import { useAuth } from '../../context/AuthContext';
import { useEffect } from 'react';

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { smtpStatus, smtpWizardOpen, openSmtpWizard, closeSmtpWizard } = useAuth();

  useEffect(() => {
    if (smtpStatus && (!smtpStatus.isConfigured || smtpStatus.requiresReauthentication)) {
      openSmtpWizard();
    }
  }, [smtpStatus, openSmtpWizard]);

  return (
    <div className="flex h-screen bg-[#0B1529] overflow-hidden">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed(c => !c)}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 lg:p-6">
            <Outlet />
          </div>
        </main>
      </div>
      <SmtpSetupWizard open={smtpWizardOpen} onClose={closeSmtpWizard} />
    </div>
  );
}
