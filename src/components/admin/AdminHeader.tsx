import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, ChevronDown, LogOut, Shield, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/auth.service';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { AnimatePresence, motion } from 'framer-motion';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

const PAGE_TITLES: Record<string, string> = {
  '/admin/dashboard': 'Admin Dashboard',
  '/admin/users': 'User Management',
  '/admin/email-history': 'All Email History',
  '/admin/activity-logs': 'Activity Logs',
  '/admin/job-automation': 'Job Automation',
  '/admin/settings': 'Settings',
};

interface AdminHeaderProps {
  onMenuClick: () => void;
}

function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  useBodyScrollLock(true);

  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.newPassword !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await authService.changePassword(form.currentPassword, form.newPassword, form.confirmPassword);
      toast.success('Password changed successfully.');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-2xl p-4 sm:p-6 shadow-2xl z-10">
        <h3 className="text-lg font-semibold text-[#F1F5FF] mb-4">Change Password</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Current Password" type="password" value={form.currentPassword}
            onChange={e => setForm(f => ({ ...f, currentPassword: e.target.value }))} required />
          <Input label="New Password" type="password" value={form.newPassword}
            onChange={e => setForm(f => ({ ...f, newPassword: e.target.value }))} required />
          <Input label="Confirm New Password" type="password" value={form.confirmPassword}
            onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))} required />
          {error && <p className="text-sm text-[#EF4444]">{error}</p>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
            <Button variant="secondary" size="sm" type="button" onClick={onClose}>Cancel</Button>
            <Button size="sm" type="submit" loading={loading}>Change Password</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const title = Object.entries(PAGE_TITLES).find(([path]) => location.pathname.startsWith(path))?.[1] || 'Admin Panel';

  const handleSignOut = async () => {
    try { await signOut(); navigate('/login', { replace: true }); }
    catch { toast.error('Unable to sign out.'); }
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#101D35]/80 backdrop-blur-md border-b border-[rgba(148,163,184,0.1)] px-4 lg:px-6 py-3">
        <div className="flex min-w-0 items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button onClick={onMenuClick} aria-label="Open admin navigation" className="lg:hidden flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D] transition-colors">
              <Menu size={20} />
            </button>
            <h1 className="min-w-0 truncate text-base font-semibold text-[#F1F5FF] sm:text-lg" style={{ fontFamily: 'Manrope, sans-serif' }}>{title}</h1>
          </div>

          <div className="flex flex-shrink-0 items-center gap-1 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#10B9D4]/10 border border-[#10B9D4]/20">
              <Shield size={14} className="text-[#10B9D4]" />
              <span className="text-xs text-[#10B9D4] font-medium">Super Admin</span>
            </div>

            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-label="Admin account menu"
                className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl p-1.5 hover:bg-[#13223D] transition-colors"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#2878ED] to-[#10B9D4] text-xs font-semibold text-white">
                  {user?.name?.slice(0, 1).toUpperCase() ?? 'A'}
                </span>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-medium text-[#F1F5FF] leading-tight">{user?.name}</p>
                  <p className="text-xs text-[#A5B3CC] leading-tight truncate max-w-[140px]">{user?.email}</p>
                </div>
                <ChevronDown size={14} className="text-[#A5B3CC] hidden sm:block" />
              </button>
              {dropdownOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-56 max-w-[calc(100vw-1rem)] bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-2xl shadow-2xl z-20 overflow-hidden">
                    <div className="p-3 border-b border-[rgba(148,163,184,0.1)]">
                      <p className="text-sm font-medium text-[#F1F5FF] truncate">{user?.name}</p>
                      <p className="text-xs text-[#A5B3CC] truncate">{user?.email}</p>
                      <span className="mt-1 inline-flex items-center gap-1 text-xs text-[#10B9D4]"><Shield size={10} /> Super Admin</span>
                    </div>
                    <div className="p-1">
                      <button
                        onClick={() => { setChangePasswordOpen(true); setDropdownOpen(false); }}
                        className="min-h-11 w-full flex items-center gap-2 px-3 py-2 text-sm text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D] rounded-xl transition-colors"
                      >
                        <KeyRound size={14} /> Change Password
                      </button>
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

      <AnimatePresence>
        {changePasswordOpen && <ChangePasswordModal onClose={() => setChangePasswordOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
