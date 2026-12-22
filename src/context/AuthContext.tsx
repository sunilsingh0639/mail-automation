import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { GmailUser } from '../types';
import { authService } from '../services/auth.service';

interface AuthContextType {
  user: GmailUser | null;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  isTokenValid: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<GmailUser | null>(() => {
    const saved = localStorage.getItem('gmail_user_info');
    return saved ? JSON.parse(saved) : null;
  });
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => { authService.init().catch(() => {}); }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    try {
      const gmailUser = await authService.signIn();
      setUser(gmailUser);
      localStorage.setItem('gmail_user_info', JSON.stringify({ email: gmailUser.email, name: gmailUser.name, picture: gmailUser.picture }));
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    authService.signOut();
    setUser(null);
    localStorage.removeItem('gmail_user_info');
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
