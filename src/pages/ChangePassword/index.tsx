import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { authService } from '../../services/auth.service';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import toast from 'react-hot-toast';

export default function ChangePassword() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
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
      toast.success('Password changed. Please sign in again.');
      await signOut();
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#0B1529] px-3 py-6 sm:px-4 sm:py-10">
      <section className="w-full max-w-md rounded-2xl border border-[rgba(148,163,184,0.18)] bg-[#13223D] p-5 shadow-2xl sm:p-7">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B]">
            <KeyRound size={22} />
          </div>
          <h1 className="text-xl font-bold text-[#F1F5FF]">Change Your Password</h1>
          <p className="mt-2 text-sm text-[#A5B3CC]">
            Your account requires a password change before you can continue.
          </p>
          <p className="mt-1 break-all text-xs text-[#A5B3CC]">Signed in as: <span className="text-[#F1F5FF]">{user?.email}</span></p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Current (Temporary) Password" type="password" value={form.currentPassword}
            onChange={e => setForm(f => ({ ...f, currentPassword: e.target.value }))} required />
          <Input label="New Password" type="password" value={form.newPassword}
            onChange={e => setForm(f => ({ ...f, newPassword: e.target.value }))}
            placeholder="Min 8 chars, upper, lower, digit, special" required />
          <Input label="Confirm New Password" type="password" value={form.confirmPassword}
            onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))} required />
          {error && <p className="text-sm text-[#EF4444]">{error}</p>}
          <Button type="submit" className="w-full" loading={loading}>Set New Password</Button>
        </form>
      </section>
    </main>
  );
}
