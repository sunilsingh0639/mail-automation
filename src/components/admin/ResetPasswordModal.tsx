import React, { useState } from 'react';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { Button } from '../../components/common/Button';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface Props { userId: number; userEmail: string; onClose: () => void; }

function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
  let pwd = 'A' + 'a' + '2' + '!';
  for (let i = 4; i < 12; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
  return pwd.split('').sort(() => Math.random() - 0.5).join('');
}

export function ResetPasswordModal({ userId, userEmail, onClose }: Props) {
  useBodyScrollLock(true);

  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (pwd !== confirm) { setError('Passwords do not match.'); return; }
    if (pwd.length < 8) { setError('Minimum 8 characters required.'); return; }
    setLoading(true);
    try {
      await adminService.resetPassword(userId, pwd, confirm);
      toast.success('Password reset. User must change it on next login.');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const gen = () => { const p = generatePassword(); setPwd(p); setConfirm(p); setShow(true); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-[rgba(148,163,184,0.18)] bg-[#13223D] p-4 shadow-2xl z-10 sm:p-6">
        <h3 className="text-lg font-semibold text-[#F1F5FF] mb-1">Reset Password</h3>
        <p className="text-sm text-[#A5B3CC] mb-5">For: <span className="text-[#F1F5FF]">{userEmail}</span></p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-[#A5B3CC] block mb-1.5">New Temporary Password</label>
            <div className="relative">
              <input type={show ? 'text' : 'password'} value={pwd} onChange={e => setPwd(e.target.value)}
                className="w-full bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl px-4 py-2.5 pr-20 text-[#F1F5FF] focus:outline-none focus:border-[#2878ED]"
                placeholder="Min 8 chars" required />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                <button type="button" onClick={() => setShow(s => !s)} className="p-1 text-[#A5B3CC] hover:text-[#F1F5FF]">
                  {show ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button type="button" onClick={gen} className="p-1 text-[#A5B3CC] hover:text-[#10B9D4]" title="Generate">
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-[#A5B3CC] block mb-1.5">Confirm Password</label>
            <input type={show ? 'text' : 'password'} value={confirm} onChange={e => setConfirm(e.target.value)}
              className="w-full bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl px-4 py-2.5 text-[#F1F5FF] focus:outline-none focus:border-[#2878ED]"
              placeholder="Repeat password" required />
          </div>
          {error && <p className="text-sm text-[#EF4444]">{error}</p>}
          <p className="text-xs text-[#A5B3CC] bg-[#0B1529] rounded-xl p-3">
            The user will be required to change this password on next login. This does not affect their Gmail SMTP credentials.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
            <Button variant="secondary" size="sm" type="button" onClick={onClose}>Cancel</Button>
            <Button size="sm" type="submit" loading={loading}>Reset Password</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
