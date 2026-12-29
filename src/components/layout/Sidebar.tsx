import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Mail, FileText, Send, History, Settings, X, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { jobAutomationService } from '../../services/job-automation.service';
import { useAuth } from '../../context/AuthContext';

const BASE_NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, isJobAutomation: false },
  { path: '/template', label: 'Mail Template', icon: Mail, isJobAutomation: false },
  { path: '/resume', label: 'Resume Management', icon: FileText, isJobAutomation: false },
  { path: '/send', label: 'Send Mail', icon: Send, isJobAutomation: false },
  { path: '/history', label: 'Email History', icon: History, isJobAutomation: false },
  { path: '/settings', label: 'Settings', icon: Settings, isJobAutomation: false },
];

const JOB_AUTO_ITEM = {
  path: '/job-automation/dashboard',
  label: 'Smart Job Automation',
  icon: Zap,
  isJobAutomation: true,
};

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

interface NavItemType { path: string; label: string; icon: React.ElementType; isJobAutomation: boolean; }

function Logo({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex items-center gap-3 px-4 py-5 border-b border-[rgba(148,163,184,0.1)]">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2878ED] to-[#10B9D4] flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/30">
        <Send size={18} className="text-white" />
      </div>
      <AnimatePresence>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            className="font-bold text-lg text-[#F1F5FF] whitespace-nowrap overflow-hidden"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            CareerMailer
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ item, collapsed, onNavigate }: { item: NavItemType; collapsed: boolean; onNavigate: () => void }) {
  const location = useLocation();
  const isActive = item.isJobAutomation
    ? location.pathname.startsWith('/job-automation')
    : item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={`flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-xl mx-2 transition-all duration-200 group relative ${
        isActive
          ? item.isJobAutomation
            ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/20'
            : 'bg-gradient-to-r from-[#2878ED] to-[#10B9D4] text-white shadow-lg shadow-blue-500/20'
          : 'text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D]'
      }`}
    >
      <Icon size={18} className="flex-shrink-0" />
      <AnimatePresence>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            className="text-sm font-medium whitespace-nowrap overflow-hidden"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      {collapsed && (
        <div className="absolute left-full ml-2 px-2 py-1 bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-lg text-xs text-[#F1F5FF] whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
          {item.label}
        </div>
      )}
    </NavLink>
  );
}

export function Sidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }: SidebarProps) {
  const [jobAutoEnabled, setJobAutoEnabled] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    jobAutomationService.getFeatureStatus()
      .then(r => setJobAutoEnabled(r.enabled))
      .catch(() => setJobAutoEnabled(false));
  }, []);

  const navItems = jobAutoEnabled && user?.smartJobAutomationEnabled
    ? [...BASE_NAV_ITEMS, JOB_AUTO_ITEM]
    : BASE_NAV_ITEMS;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0C172D]">
      <Logo collapsed={collapsed} />
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <NavItem key={item.path} item={item} collapsed={collapsed} onNavigate={onCloseMobile} />
        ))}
      </nav>
      <div className="hidden p-3 border-t border-[rgba(148,163,184,0.1)] lg:block">
        <button
          onClick={onToggleCollapse}
          className="hidden w-full items-center justify-center p-2 rounded-xl text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D] transition-colors lg:flex"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 64 : 240 }}
        transition={{ duration: 0.2 }}
        className="hidden lg:flex flex-col h-screen sticky top-0 flex-shrink-0 overflow-hidden border-r border-[rgba(148,163,184,0.1)]"
      >
        {sidebarContent}
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 z-50 h-dvh w-[min(16rem,calc(100vw-2rem))] lg:hidden"
              aria-label="Main navigation"
            >
              <div className="absolute top-4 right-4 z-10">
                <button onClick={onCloseMobile} aria-label="Close navigation" className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D]">
                  <X size={18} />
                </button>
              </div>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
