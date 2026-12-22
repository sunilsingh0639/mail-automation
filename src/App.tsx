import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { AppRouter } from './routes';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#13223D',
              color: '#F1F5FF',
              border: '1px solid rgba(148,163,184,0.18)',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#22C55E', secondary: '#13223D' } },
            error: { iconTheme: { primary: '#EF4444', secondary: '#13223D' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
