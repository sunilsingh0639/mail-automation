import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LockKeyhole, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';

export default function Login() {
  const { signIn, sessionError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await signIn(email, password);
      const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/';
      navigate(destination, { replace: true });
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : 'Sign in failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0B1529] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-[rgba(148,163,184,0.18)] bg-[#13223D] p-7 shadow-2xl sm:p-9">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2878ED]/15 text-[#2878ED]">
            <Mail size={22} />
          </div>
          <h1 className="text-2xl font-bold text-[#F1F5FF]" style={{ fontFamily: 'Manrope, sans-serif' }}>CareerMailer</h1>
          <p className="mt-2 text-sm text-[#A5B3CC]">Sign in to your application account</p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-[#F1F5FF]">Email</span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={event => setEmail(event.target.value)}
              className="w-full rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0B1529] px-4 py-3 text-sm text-[#F1F5FF] outline-none focus:border-[#2878ED]"
              placeholder="you@example.com"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-[#F1F5FF]">Password</span>
            <div className="relative">
              <LockKeyhole size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A5B3CC]" />
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={event => setPassword(event.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0B1529] py-3 pl-10 pr-4 text-sm text-[#F1F5FF] outline-none focus:border-[#2878ED]"
                placeholder="Application password"
              />
            </div>
          </label>
          {(error || sessionError) && (
            <p role="alert" className="rounded-xl border border-[#EF4444]/20 bg-[#EF4444]/10 px-3 py-2 text-sm text-[#EF4444]">
              {error || sessionError}
            </p>
          )}
          <Button type="submit" className="w-full" loading={isSubmitting}>Sign In</Button>
        </form>
      </section>
    </main>
  );
}
