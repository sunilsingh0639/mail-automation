import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { GmailUser } from '../types';
import { authService } from '../services/auth.service';
import { gmailService } from '../services/gmail.service';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: GmailUser | null;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  isTokenValid: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<GmailUser | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    gmailService.account().then((response: any) => {
      const account = response.data;
      if (account?.connected) setUser({ email: account.email, name: account.email, picture: '', accessToken: '' });
    }).catch(() => {});
  }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    try {
      const gmailUser = await authService.signIn();
      setUser(gmailUser);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to connect Gmail.');
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    gmailService.disconnect().catch(() => {});
    authService.signOut();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isConnecting, connect, disconnect, isTokenValid: authService.isTokenValid }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
