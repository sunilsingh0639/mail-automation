import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, History, Activity, Settings, X,
  ChevronLeft, ChevronRight, Send, Shield, LogOut, Zap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { jobAutomationService } from '../../services/job-automation.service';
import toast from 'react-hot-toast';

interface AdminNavItem { path: string; label: string; icon: React.ElementType; }

const BASE_NAV_ITEMS: AdminNavItem[] = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/users', label: 'User Management', icon: Users },
  { path: '/admin/email-history', label: 'All Email History', icon: History },
  { path: '/admin/activity-logs', label: 'Activity Logs', icon: Activity },
];

const JOB_AUTO_ITEM: AdminNavItem = { path: '/admin/job-automation', label: 'Job Automation', icon: Zap };
const SETTINGS_ITEM: AdminNavItem = { path: '/admin/settings', label: 'Settings', icon: Settings };

interface AdminSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

function Logo({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex items-center gap-3 px-4 py-5 border-b border-[rgba(148,163,184,0.1)]">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2878ED] to-[#10B9D4] flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/30">
        <Send size={18} className="text-white" />
      </div>
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            className="overflow-hidden"
          >
            <span className="font-bold text-lg text-[#F1F5FF] whitespace-nowrap block" style={{ fontFamily: 'Manrope, sans-serif' }}>
              CareerMailer
            </span>
            <span className="text-xs text-[#10B9D4] font-medium flex items-center gap-1 whitespace-nowrap">
              <Shield size={10} /> Super Admin
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ item, collapsed, onNavigate }: { item: AdminNavItem; collapsed: boolean; onNavigate: () => void }) {
  const location = useLocation();
  const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={`flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-xl mx-2 transition-all duration-200 group relative ${
        isActive
          ? 'bg-gradient-to-r from-[#2878ED] to-[#10B9D4] text-white shadow-lg shadow-blue-500/20'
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

export function AdminSidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }: AdminSidebarProps) {
  const { signOut } = useAuth();
  const [jobAutoEnabled, setJobAutoEnabled] = useState(false);

  useEffect(() => {
    jobAutomationService.getFeatureStatus()
      .then(r => setJobAutoEnabled(r.enabled))
      .catch(() => setJobAutoEnabled(false));
  }, []);

  const navItems = jobAutoEnabled
    ? [...BASE_NAV_ITEMS, JOB_AUTO_ITEM, SETTINGS_ITEM]
    : [...BASE_NAV_ITEMS, SETTINGS_ITEM];

  const handleSignOut = async () => {
    try { await signOut(); } catch { toast.error('Unable to sign out.'); }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0C172D]">
      <Logo collapsed={collapsed} />
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <NavItem key={item.path} item={item} collapsed={collapsed} onNavigate={onCloseMobile} />
        ))}
      </nav>
      <div className="p-3 border-t border-[rgba(148,163,184,0.1)] space-y-1">
        <button
          onClick={() => { onCloseMobile(); void handleSignOut(); }}
          className="min-h-11 w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mx-0 text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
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
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 z-50 h-dvh w-[min(16rem,calc(100vw-2rem))] lg:hidden"
              aria-label="Admin navigation"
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
