import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, type AppUser } from '../services/auth.service';
import { smtpService, type SmtpStatus } from '../services/smtp.service';

interface AuthContextType {
  user: AppUser | null;
  senderEmail: string | null;
  isLoading: boolean;
  sessionError: string | null;
  smtpStatus: SmtpStatus | null;
  smtpWizardOpen: boolean;
  openSmtpWizard: () => void;
  closeSmtpWizard: () => void;
  refreshSmtpStatus: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ role: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [senderEmail, setSenderEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [smtpStatus, setSmtpStatus] = useState<SmtpStatus | null>(null);
  const [smtpWizardOpen, setSmtpWizardOpen] = useState(false);

  const refreshSmtpStatus = useCallback(async () => {
    const response = await smtpService.status();
    setSmtpStatus(response.data);
  }, []);

  useEffect(() => {
    let active = true;
    authService.session()
      .then(response => {
        if (!active) return;
        const sessionUser = response.data.authenticated ? response.data.user : null;
        setUser(sessionUser);
        setSenderEmail(response.data.senderEmail);
        if (sessionUser?.role === 'User') {
          smtpService.status().then(statusResponse => {
            if (!active) return;
            setSmtpStatus(statusResponse.data);
          }).catch(() => {});
        }
      })
      .catch(error => {
        if (!active) return;
        setSessionError(error instanceof Error ? error.message : 'Unable to verify your application session.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const response = await authService.signIn(email, password);
    const signedInUser = response.data.user!;
    setUser(signedInUser);
    setSenderEmail(response.data.senderEmail);

    if (signedInUser.role === 'User') {
      try {
        const statusResponse = await smtpService.status();
        setSmtpStatus(statusResponse.data);
        setSmtpWizardOpen(!statusResponse.data.isConfigured);
      } catch {
        setSmtpStatus(null);
      }
    }
    setSessionError(null);
    return { role: signedInUser.role };
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setUser(null);
    setSenderEmail(null);
    setSmtpStatus(null);
    setSmtpWizardOpen(false);
  }, []);

  const openSmtpWizard = useCallback(() => setSmtpWizardOpen(true), []);
  const closeSmtpWizard = useCallback(() => setSmtpWizardOpen(false), []);

  return (
    <AuthContext.Provider value={{
      user,
      senderEmail,
      isLoading,
      sessionError,
      smtpStatus,
      smtpWizardOpen,
      openSmtpWizard,
      closeSmtpWizard,
      refreshSmtpStatus,
      signIn,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
