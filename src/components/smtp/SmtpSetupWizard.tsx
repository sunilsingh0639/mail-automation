import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, ExternalLink, Mail, ShieldCheck, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { smtpService } from '../../services/smtp.service';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface SmtpSetupWizardProps {
  open: boolean;
  onClose: () => void;
}

export function SmtpSetupWizard({ open, onClose }: SmtpSetupWizardProps) {
  useBodyScrollLock(open);
  const { user, smtpStatus, refreshSmtpStatus } = useAuth();
  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setStep(1);
      setSuccess(false);
      setError('');
      setAppPassword('');
      setDisplayName(smtpStatus?.senderDisplayName || user?.name || '');
    }
  }, [open, smtpStatus?.senderDisplayName, user?.name]);

  const normalizePassword = (value: string) => value.replace(/\s|-/g, '');

  const testConnection = async () => {
    const normalized = normalizePassword(appPassword);
    if (normalized.length !== 16) {
      setError('Enter a valid 16-character Gmail App Password.');
      return;
    }
    setError('');
    setIsVerifying(true);
    try {
      await smtpService.testConnection({
        senderEmail: user?.email,
        senderDisplayName: displayName,
        appPassword: normalized,
        host: 'smtp.gmail.com',
        port: 465,
        securityType: 'SSL/TLS',
      });
      toast.success('Gmail SMTP connection verified');
    } catch (testError) {
      setError(testError instanceof Error ? testError.message : 'SMTP connection test failed.');
    } finally {
      setIsVerifying(false);
    }
  };

  const saveConfiguration = async () => {
    const normalized = normalizePassword(appPassword);
    if (!displayName.trim()) {
      setError('Sender display name is required.');
      return;
    }
    if (normalized.length !== 16) {
      setError('Enter a valid 16-character Gmail App Password.');
      return;
    }
    setError('');
    setIsVerifying(true);
    try {
      await smtpService.save({
        senderEmail: user?.email,
        senderDisplayName: displayName.trim(),
        appPassword: normalized,
        host: 'smtp.gmail.com',
        port: 465,
        securityType: 'SSL/TLS',
      });
      await refreshSmtpStatus();
      setSuccess(true);
      setAppPassword('');
      toast.success('Gmail account connected successfully');
      window.setTimeout(onClose, 1800);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'SMTP verification failed.');
    } finally {
      setIsVerifying(false);
    }
  };

  const closeAndClear = () => {
    setAppPassword('');
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#060D1B]/85 px-2 py-[calc(0.5rem+env(safe-area-inset-top))] pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-sm sm:px-3 sm:py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="smtp-wizard-title"
            className="relative max-h-[calc(100dvh-1rem)] w-full max-w-xl overflow-y-auto rounded-3xl border border-[rgba(148,163,184,0.18)] bg-[#13223D] shadow-2xl sm:max-h-[calc(100dvh-3rem)]"
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 18 }}
          >
            <button onClick={closeAndClear} className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-lg text-[#A5B3CC] hover:bg-[#0B1529] hover:text-[#F1F5FF] sm:right-4 sm:top-4" aria-label="Close SMTP setup">
              <X size={18} />
            </button>

            {success ? (
              <div className="px-6 py-14 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#22C55E]/15 text-[#22C55E]">
                  <CheckCircle2 size={44} />
                </motion.div>
                <h2 className="mt-5 text-2xl font-bold text-[#F1F5FF]">Your Gmail account has been connected successfully.</h2>
                <p className="mt-2 text-sm text-[#A5B3CC]">{user?.email}</p>
              </div>
            ) : (
              <>
                <div className="border-b border-[rgba(148,163,184,0.1)] px-4 pb-4 pt-6 pr-12 sm:px-6 sm:pb-5 sm:pt-7 sm:pr-14">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2878ED] to-[#10B9D4] text-white">
                    <Mail size={21} />
                  </div>
                  <h2 id="smtp-wizard-title" className="text-xl font-bold text-[#F1F5FF] sm:text-2xl" style={{ fontFamily: 'Manrope, sans-serif' }}>Welcome to CareerMailer!</h2>
                  <p className="mt-2 text-sm text-[#A5B3CC]">Connect your Gmail account to start sending emails directly from your own email address.</p>
                  <div className="mt-4 rounded-xl border border-[#F59E0B]/20 bg-[#F59E0B]/10 px-4 py-3 text-sm text-[#F59E0B]">
                    Your Gmail SMTP configuration is not completed. Please complete the following steps to enable email sending.
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1 px-3 pt-4 sm:gap-2 sm:px-6 sm:pt-5">
                  {['2-Step Verification', 'App Password', 'SMTP Setup'].map((label, index) => (
                    <div key={label} className="text-center">
                      <div className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${step >= index + 1 ? 'bg-[#2878ED] text-white' : 'bg-[#0B1529] text-[#A5B3CC]'}`}>{index + 1}</div>
                      <p className={`mt-2 text-[11px] ${step === index + 1 ? 'text-[#F1F5FF]' : 'text-[#A5B3CC]'}`}>{label}</p>
                    </div>
                  ))}
                </div>

                <div className="px-4 py-4 sm:px-6 sm:py-5">
                  {step === 1 && (
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <ShieldCheck className="mt-1 flex-shrink-0 text-[#10B9D4]" size={20} />
                        <div>
                          <h3 className="font-semibold text-[#F1F5FF]">Enable Google 2-Step Verification</h3>
                          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-[#A5B3CC]">
                            <li>Open your Google Account.</li>
                            <li>Navigate to the Security section.</li>
                            <li>Find and enable 2-Step Verification.</li>
                            <li>Return to CareerMailer and click Next Step.</li>
                          </ol>
                        </div>
                      </div>
                      <Button variant="secondary" icon={<ExternalLink size={16} />} onClick={() => window.open('https://myaccount.google.com/security', '_blank', 'noopener,noreferrer')}>
                        Open Google Security Settings
                      </Button>
                      <div className="flex justify-end">
                        <Button onClick={() => setStep(2)}>Next Step</Button>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-4">
                      <h3 className="font-semibold text-[#F1F5FF]">Generate Gmail App Password</h3>
                      <ol className="list-decimal space-y-1 pl-5 text-sm text-[#A5B3CC]">
                        <li>Open the Google App Passwords page.</li>
                        <li>Sign in with the Gmail account registered with CareerMailer.</li>
                        <li>Enter CareerMailer as the application name.</li>
                        <li>Create a new App Password and copy all 16 characters.</li>
                        <li>Return here and continue.</li>
                      </ol>
                      <Button variant="secondary" icon={<ExternalLink size={16} />} onClick={() => window.open('https://myaccount.google.com/apppasswords', '_blank', 'noopener,noreferrer')}>
                        Generate Gmail App Password
                      </Button>
                      <p className="rounded-xl bg-[#0B1529] px-3 py-2 text-xs text-[#A5B3CC]">
                        If App Passwords are unavailable, check Google account restrictions or workspace security settings. The App Password is not your CareerMailer login password.
                      </p>
                      <div className="flex justify-between">
                        <Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => setStep(1)}>Back</Button>
                        <Button onClick={() => setStep(3)}>Next Step</Button>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      <Input label="Sender Gmail Address" value={user?.email || ''} readOnly />
                      <Input label="Sender Display Name" value={displayName} onChange={event => setDisplayName(event.target.value)} />
                      <label className="block space-y-1.5">
                        <span className="text-sm font-medium text-[#F1F5FF]">Gmail App Password</span>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={appPassword}
                            onChange={event => setAppPassword(event.target.value)}
                            placeholder="xxxx xxxx xxxx xxxx"
                            className="w-full rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0B1529] px-4 py-3 pr-12 text-sm text-[#F1F5FF] outline-none focus:border-[#2878ED]"
                          />
                          <button type="button" onClick={() => setShowPassword(value => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A5B3CC]" aria-label={showPassword ? 'Hide app password' : 'Show app password'}>
                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                          </button>
                        </div>
                      </label>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Input label="SMTP Host" value="smtp.gmail.com" readOnly />
                        <Input label="SMTP Port" value="465" readOnly />
                        <Input label="Security Type" value="SSL/TLS" readOnly />
                      </div>
                      {error && <p role="alert" className="rounded-xl border border-[#EF4444]/20 bg-[#EF4444]/10 px-3 py-2 text-sm text-[#EF4444]">{error}</p>}
                      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-between">
                        <Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => setStep(2)}>Back</Button>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <Button variant="secondary" loading={isVerifying} onClick={testConnection}>Test SMTP Connection</Button>
                          <Button loading={isVerifying} onClick={saveConfiguration}>Verify &amp; Save</Button>
                        </div>
                      </div>
                      <button onClick={closeAndClear} className="w-full text-center text-xs text-[#A5B3CC] hover:text-[#F1F5FF]">Skip for Now / Configure Later</button>
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
