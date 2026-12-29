import React, { useState, useCallback } from 'react';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { adminService, type CreateUserPayload } from '../../services/admin.service';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface Props { onClose: () => void; onCreated: () => void; }

function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
  let pwd = '';
  // Ensure requirements
  pwd += 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)];
  pwd += 'abcdefghjkmnpqrstuvwxyz'[Math.floor(Math.random() * 22)];
  pwd += '23456789'[Math.floor(Math.random() * 8)];
  pwd += '!@#$%'[Math.floor(Math.random() * 5)];
  for (let i = 4; i < 12; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
  return pwd.split('').sort(() => Math.random() - 0.5).join('');
}

export function CreateUserModal({ onClose, onCreated }: Props) {
  useBodyScrollLock(true);

  const [form, setForm] = useState<CreateUserPayload>({
    fullName: '', email: '', password: '', confirmPassword: '',
    mobileNumber: '', isActive: true, smartJobAutomationEnabled: false,
  });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.email.trim() || !form.email.includes('@')) e.email = 'Valid email is required.';
    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 8) e.password = 'Minimum 8 characters.';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await adminService.createUser(form);
      toast.success('User created successfully.');
      onCreated();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create user.');
    } finally {
      setLoading(false);
    }
  };

  const set = useCallback((field: keyof CreateUserPayload, value: string | boolean) =>
    setForm(f => ({ ...f, [field]: value })), []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-[rgba(148,163,184,0.18)] bg-[#13223D] p-4 shadow-2xl z-10 sm:p-6 sm:max-h-[90dvh]">
        <h3 className="text-lg font-semibold text-[#F1F5FF] mb-5">Create New User</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Full Name *" value={form.fullName} onChange={e => set('fullName', e.target.value)}
            placeholder="John Doe" error={errors.fullName} />
          <Input label="Gmail Address *" type="email" value={form.email} onChange={e => set('email', e.target.value)}
            placeholder="user@gmail.com" error={errors.email} />
          <div>
            <label className="text-sm font-medium text-[#A5B3CC] block mb-1.5">Password *</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={form.password}
                onChange={e => set('password', e.target.value)}
                className={`w-full bg-[#0B1529] border ${errors.password ? 'border-[#EF4444]' : 'border-[rgba(148,163,184,0.18)]'} rounded-xl px-4 py-2.5 pr-20 text-[#F1F5FF] focus:outline-none focus:border-[#2878ED]`}
                placeholder="Min 8 chars, upper, lower, digit, special"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                <button type="button" onClick={() => setShowPwd(s => !s)} className="p-1 text-[#A5B3CC] hover:text-[#F1F5FF]">
                  {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button type="button" onClick={() => { const p = generatePassword(); set('password', p); set('confirmPassword', p); setShowPwd(true); }}
                  className="p-1 text-[#A5B3CC] hover:text-[#10B9D4]" title="Generate password">
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>
            {errors.password && <span className="text-xs text-[#EF4444]">{errors.password}</span>}
          </div>
          <Input label="Confirm Password *" type={showPwd ? 'text' : 'password'} value={form.confirmPassword}
            onChange={e => set('confirmPassword', e.target.value)} error={errors.confirmPassword} />
          <Input label="Mobile Number (Optional)" value={form.mobileNumber ?? ''} onChange={e => set('mobileNumber', e.target.value)}
            placeholder="+91 9876543210" />
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-[#A5B3CC]">Account Status</label>
            <button type="button" onClick={() => set('isActive', !form.isActive)}
              className={`relative w-11 h-6 rounded-full transition-colors ${form.isActive ? 'bg-[#22C55E]' : 'bg-[#A5B3CC]/30'}`}>
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${form.isActive ? 'translate-x-5' : ''}`} />
            </button>
            <span className="text-sm text-[#A5B3CC]">{form.isActive ? 'Active' : 'Inactive'}</span>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-[#A5B3CC]">Smart Job Automation Access</label>
            <button type="button" onClick={() => set('smartJobAutomationEnabled', !form.smartJobAutomationEnabled)}
              className={`relative w-11 h-6 rounded-full transition-colors ${form.smartJobAutomationEnabled ? 'bg-[#2878ED]' : 'bg-[#A5B3CC]/30'}`}>
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${form.smartJobAutomationEnabled ? 'translate-x-5' : ''}`} />
            </button>
            <span className="text-sm text-[#A5B3CC]">{form.smartJobAutomationEnabled ? 'Enabled' : 'Disabled'}</span>
          </div>
          <p className="text-xs text-[#A5B3CC] bg-[#0B1529] rounded-xl p-3">
            The user will be required to change their password on first login. SMTP must be configured by the user.
          </p>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end sm:gap-3">
            <Button variant="secondary" size="sm" type="button" onClick={onClose}>Cancel</Button>
            <Button size="sm" type="submit" loading={loading}>Create User</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
