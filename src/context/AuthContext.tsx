import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, type AppUser } from '../services/auth.service';

interface AuthContextType {
  user: AppUser | null;
  senderEmail: string | null;
  isLoading: boolean;
  sessionError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [senderEmail, setSenderEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    authService.session()
      .then(response => {
        if (!active) return;
        setUser(response.data.authenticated ? response.data.user : null);
        setSenderEmail(response.data.senderEmail);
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
    setUser(response.data.user);
    setSenderEmail(response.data.senderEmail);
    setSessionError(null);
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setUser(null);
    setSenderEmail(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, senderEmail, isLoading, sessionError, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
