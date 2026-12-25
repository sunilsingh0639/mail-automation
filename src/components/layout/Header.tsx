import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Bell, ChevronDown, LogOut, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/dashboard': 'Dashboard',
  '/template': 'Mail Template',
  '/resume': 'Resume Management',
  '/send': 'Send Mail',
  '/history': 'Email History',
  '/settings': 'Settings',
  '/job-automation/dashboard': 'Job Automation',
  '/job-automation/connected-accounts': 'Connected Accounts',
  '/job-automation/preferences': 'Job Preferences',
  '/job-automation/hiring-posts': 'Hiring Posts',
  '/job-automation/discovered-jobs': 'Discovered Jobs',
  '/job-automation/pending-applications': 'Pending Applications',
  '/job-automation/application-history': 'Application History',
  '/job-automation/settings': 'Automation Settings',
  '/job-automation/logs': 'Automation Logs',
};

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();
  const { user, signOut } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const title = PAGE_TITLES[location.pathname] || 'CareerMailer';

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to sign out.');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#101D35]/80 backdrop-blur-md border-b border-[rgba(148,163,184,0.1)] px-4 lg:px-6 py-3">
      <div className="flex min-w-0 items-center justify-between gap-2 sm:gap-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            onClick={onMenuClick}
            aria-label="Open navigation"
            className="lg:hidden flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D] transition-colors"
          >
            <Menu size={20} />
          </button>
          <h1 className="min-w-0 truncate text-base font-semibold text-[#F1F5FF] sm:text-lg" style={{ fontFamily: 'Manrope, sans-serif' }}>{title}</h1>
        </div>

        <div className="flex flex-shrink-0 items-center gap-1 sm:gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#13223D] border border-[rgba(148,163,184,0.18)]">
            <UserRound size={14} className="text-[#22C55E]" />
            <span className="text-xs text-[#A5B3CC] max-w-[180px] truncate">{user?.email}</span>
          </div>

          <button aria-label="Notifications" className="flex h-11 w-11 items-center justify-center rounded-xl text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D] transition-colors relative">
            <Bell size={18} />
          </button>

          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl p-1.5 hover:bg-[#13223D] transition-colors"
              aria-label="Account menu"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2878ED]/20 text-xs font-semibold text-[#F1F5FF] ring-2 ring-[#2878ED]/40">
                {user?.name.slice(0, 1).toUpperCase()}
              </span>
              <ChevronDown size={14} className="text-[#A5B3CC] hidden sm:block" />
            </button>
            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-56 max-w-[calc(100vw-1rem)] bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-2xl shadow-2xl z-20 overflow-hidden">
                  <div className="p-3 border-b border-[rgba(148,163,184,0.1)]">
                    <p className="text-sm font-medium text-[#F1F5FF] truncate">{user?.name}</p>
                    <p className="text-xs text-[#A5B3CC] truncate">{user?.email}</p>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={() => { void handleSignOut(); setDropdownOpen(false); }}
                      className="min-h-11 w-full flex items-center gap-2 px-3 py-2 text-sm text-[#EF4444] hover:bg-[#EF4444]/10 rounded-xl transition-colors"
                    >
                      <LogOut size={14} /> Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
