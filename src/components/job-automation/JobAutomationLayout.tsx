import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Link2, SlidersHorizontal, FileSearch,
  Briefcase, Clock, History, Settings, ScrollText,
  ChevronLeft, X, Zap
} from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

const SUB_NAV = [
  { path: '/job-automation/dashboard', label: 'Automation Dashboard', icon: LayoutDashboard },
  { path: '/job-automation/connected-accounts', label: 'Connected Accounts', icon: Link2 },
  { path: '/job-automation/preferences', label: 'Job Preferences', icon: SlidersHorizontal },
  { path: '/job-automation/hiring-posts', label: 'Hiring Posts', icon: FileSearch },
  { path: '/job-automation/discovered-jobs', label: 'Discovered Jobs', icon: Briefcase },
  { path: '/job-automation/pending-applications', label: 'Pending Applications', icon: Clock },
  { path: '/job-automation/application-history', label: 'Application History', icon: History },
  { path: '/job-automation/settings', label: 'Automation Settings', icon: Settings },
  { path: '/job-automation/logs', label: 'Automation Logs', icon: ScrollText },
];

interface Props { onClose: () => void; }

export function JobAutomationLayout({ onClose }: Props) {
  const [subCollapsed, setSubCollapsed] = useState(false);
  const [mobileSubOpen, setMobileSubOpen] = useState(false);
  const location = useLocation();

  useBodyScrollLock(mobileSubOpen);

  useEffect(() => {
    if (!mobileSubOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileSubOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileSubOpen]);

  const subSidebar = (
    <div className="flex flex-col h-full bg-[#0A1628] border-r border-[rgba(148,163,184,0.08)]">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-[rgba(148,163,184,0.08)]">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
          <Zap size={14} className="text-white" />
        </div>
        <AnimatePresence>
          {!subCollapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }}
              className="text-sm font-semibold text-[#F1F5FF] whitespace-nowrap overflow-hidden"
            >
              Job Automation
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto">
        {SUB_NAV.map(item => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileSubOpen(false)}
              title={subCollapsed ? item.label : undefined}
              className={`flex min-h-11 items-center gap-2.5 px-3 py-2 mx-2 rounded-lg transition-all duration-150 group relative text-sm ${
                isActive
                  ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                  : 'text-[#8899BB] hover:text-[#F1F5FF] hover:bg-[#13223D]'
              }`}
            >
              <Icon size={15} className="flex-shrink-0" />
              <AnimatePresence>
                {!subCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }}
                    className="whitespace-nowrap overflow-hidden font-medium"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {subCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-lg text-xs text-[#F1F5FF] whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                  {item.label}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-[rgba(148,163,184,0.08)] space-y-1">
        <button
          onClick={onClose}
          className="min-h-11 w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[#8899BB] hover:text-[#F1F5FF] hover:bg-[#13223D] transition-colors text-sm"
        >
          <ChevronLeft size={15} className="flex-shrink-0" />
          {!subCollapsed && <span className="font-medium">Back to App</span>}
        </button>
        <button
          onClick={() => setSubCollapsed(c => !c)}
          aria-label={subCollapsed ? 'Expand job navigation' : 'Collapse job navigation'}
          className="hidden min-h-11 w-full items-center justify-center p-1.5 rounded-lg text-[#8899BB] hover:text-[#F1F5FF] hover:bg-[#13223D] transition-colors lg:flex"
        >
          <ChevronLeft size={14} className={`transition-transform ${subCollapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-full">
      {/* Desktop sub-sidebar */}
      <motion.div
        animate={{ width: subCollapsed ? 56 : 220 }}
        transition={{ duration: 0.2 }}
        className="hidden lg:flex flex-col flex-shrink-0 overflow-hidden h-full"
      >
        {subSidebar}
      </motion.div>

      {/* Mobile sub-sidebar toggle */}
      <div className="lg:hidden fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-30">
        <button
          onClick={() => setMobileSubOpen(true)}
          aria-label="Open job automation navigation"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-600 shadow-lg"
        >
          <Zap size={18} className="text-white" />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileSubOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setMobileSubOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 z-50 h-dvh w-[min(14rem,calc(100vw-2rem))] lg:hidden"
              aria-label="Job automation navigation"
            >
              <div className="absolute top-3 right-3 z-10">
                <button onClick={() => setMobileSubOpen(false)} aria-label="Close job navigation" className="flex h-11 w-11 items-center justify-center rounded-lg text-[#8899BB] hover:text-white hover:bg-[#13223D]">
                  <X size={16} />
                </button>
              </div>
              {subSidebar}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 lg:p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
