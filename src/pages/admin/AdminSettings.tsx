import React, { useState } from 'react';
import { Shield, KeyRound } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { authService } from '../../services/auth.service';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminSettings() {
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) { toast.error('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await authService.changePassword(form.currentPassword, form.newPassword, form.confirmPassword);
      toast.success('Password changed successfully.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to change password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6 max-w-2xl">
      <h2 className="text-xl font-bold text-[#F1F5FF]">Admin Settings</h2>

      <Card className="min-w-0 p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-xl bg-[#2878ED]/10"><Shield size={18} className="text-[#2878ED]" /></div>
          <div>
            <h3 className="font-semibold text-[#F1F5FF]">Account Information</h3>
            <p className="text-sm text-[#A5B3CC]">Super Admin account details</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-[#0B1529] rounded-xl p-3">
            <p className="text-xs text-[#A5B3CC] mb-1">Full Name</p>
            <p className="text-sm font-medium text-[#F1F5FF]">{user?.name}</p>
          </div>
          <div className="bg-[#0B1529] rounded-xl p-3">
            <p className="text-xs text-[#A5B3CC] mb-1">Email</p>
            <p className="text-sm font-medium text-[#F1F5FF]">{user?.email}</p>
          </div>
          <div className="bg-[#0B1529] rounded-xl p-3">
            <p className="text-xs text-[#A5B3CC] mb-1">Role</p>
            <p className="text-sm font-medium text-[#10B9D4]">Super Admin</p>
          </div>
        </div>
      </Card>

      <Card className="min-w-0 p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-xl bg-[#F59E0B]/10"><KeyRound size={18} className="text-[#F59E0B]" /></div>
          <div>
            <h3 className="font-semibold text-[#F1F5FF]">Change Password</h3>
            <p className="text-sm text-[#A5B3CC]">Update your admin account password</p>
          </div>
        </div>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input label="Current Password" type="password" value={form.currentPassword}
            onChange={e => setForm(f => ({ ...f, currentPassword: e.target.value }))} required />
          <Input label="New Password" type="password" value={form.newPassword}
            onChange={e => setForm(f => ({ ...f, newPassword: e.target.value }))}
            placeholder="Min 8 chars, upper, lower, digit, special" required />
          <Input label="Confirm New Password" type="password" value={form.confirmPassword}
            onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))} required />
          <Button type="submit" loading={loading}>Change Password</Button>
        </form>
      </Card>
    </div>
  );
}
