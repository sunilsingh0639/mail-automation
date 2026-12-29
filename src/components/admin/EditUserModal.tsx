import React, { useState, useEffect } from 'react';
import { adminService, type AdminUserDetail } from '../../services/admin.service';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface Props { userId: number; onClose: () => void; onUpdated: () => void; }

export function EditUserModal({ userId, onClose, onUpdated }: Props) {
  useBodyScrollLock(true);

  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [form, setForm] = useState({ fullName: '', mobileNumber: '', isActive: true, smartJobAutomationEnabled: false });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    adminService.getUser(userId).then(res => {
      setUser(res.data);
      setForm({ fullName: res.data.fullName, mobileNumber: res.data.mobileNumber ?? '', isActive: res.data.isActive, smartJobAutomationEnabled: res.data.smartJobAutomationEnabled });
    }).catch(() => toast.error('Failed to load user.')).finally(() => setLoading(false));
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) { toast.error('Full name is required.'); return; }
    setSaving(true);
    try {
      await adminService.updateUser(userId, { fullName: form.fullName, mobileNumber: form.mobileNumber || undefined, isActive: form.isActive, smartJobAutomationEnabled: form.smartJobAutomationEnabled });
      toast.success('User updated.');
      onUpdated();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update user.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-[rgba(148,163,184,0.18)] bg-[#13223D] p-4 shadow-2xl z-10 sm:p-6">
        <h3 className="text-lg font-semibold text-[#F1F5FF] mb-5">Edit User</h3>
        {loading ? <div className="h-32 flex items-center justify-center"><div className="w-6 h-6 border-2 border-[#2878ED] border-t-transparent rounded-full animate-spin" /></div> : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-[#A5B3CC] block mb-1">Email (read-only)</label>
              <p className="text-sm text-[#F1F5FF] bg-[#0B1529] rounded-xl px-4 py-2.5 border border-[rgba(148,163,184,0.1)]">{user?.email}</p>
            </div>
            <Input label="Full Name *" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} />
            <Input label="Mobile Number" value={form.mobileNumber} onChange={e => setForm(f => ({ ...f, mobileNumber: e.target.value }))} placeholder="+91 9876543210" />
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-[#A5B3CC]">Account Status</label>
              <button type="button" onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
                className={`relative w-11 h-6 rounded-full transition-colors ${form.isActive ? 'bg-[#22C55E]' : 'bg-[#A5B3CC]/30'}`}>
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${form.isActive ? 'translate-x-5' : ''}`} />
              </button>
              <span className="text-sm text-[#A5B3CC]">{form.isActive ? 'Active' : 'Inactive'}</span>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-[#A5B3CC]">Smart Job Automation Access</label>
              <button type="button" onClick={() => setForm(f => ({ ...f, smartJobAutomationEnabled: !f.smartJobAutomationEnabled }))}
                className={`relative w-11 h-6 rounded-full transition-colors ${form.smartJobAutomationEnabled ? 'bg-[#2878ED]' : 'bg-[#A5B3CC]/30'}`}>
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${form.smartJobAutomationEnabled ? 'translate-x-5' : ''}`} />
              </button>
              <span className="text-sm text-[#A5B3CC]">{form.smartJobAutomationEnabled ? 'Enabled' : 'Disabled'}</span>
            </div>
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end sm:gap-3">
              <Button variant="secondary" size="sm" type="button" onClick={onClose}>Cancel</Button>
              <Button size="sm" type="submit" loading={saving}>Save Changes</Button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
