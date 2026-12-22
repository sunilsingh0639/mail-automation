import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Bell, ChevronDown, LogOut, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/Button';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/template': 'Mail Template',
  '/resume': 'Resume Management',
  '/send': 'Send Mail',
  '/history': 'Email History',
  '/settings': 'Settings',
};

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();
  const { user, isConnecting, connect, disconnect } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const title = PAGE_TITLES[location.pathname] || 'CareerMailer';

  return (
    <header className="sticky top-0 z-30 bg-[#101D35]/80 backdrop-blur-md border-b border-[rgba(148,163,184,0.1)] px-4 lg:px-6 py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D] transition-colors"
          >
            <Menu size={20} />
          </button>
          <h1 className="text-lg font-semibold text-[#F1F5FF]" style={{ fontFamily: 'Manrope, sans-serif' }}>{title}</h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Gmail status */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#13223D] border border-[rgba(148,163,184,0.18)]">
            {user ? (
              <>
                <Wifi size={14} className="text-[#22C55E]" />
                <span className="text-xs text-[#A5B3CC] max-w-[140px] truncate">{user.email}</span>
              </>
            ) : (
              <>
                <WifiOff size={14} className="text-[#EF4444]" />
                <span className="text-xs text-[#A5B3CC]">Not connected</span>
              </>
            )}
          </div>

          <button className="p-2 rounded-xl text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D] transition-colors relative">
            <Bell size={18} />
          </button>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[#13223D] transition-colors"
              >
                <img src={user.picture} alt={user.name} className="w-7 h-7 rounded-full ring-2 ring-[#2878ED]/40" />
                <ChevronDown size={14} className="text-[#A5B3CC] hidden sm:block" />
              </button>
              {dropdownOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-56 bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-2xl shadow-2xl z-20 overflow-hidden">
                    <div className="p-3 border-b border-[rgba(148,163,184,0.1)]">
                      <p className="text-sm font-medium text-[#F1F5FF] truncate">{user.name}</p>
                      <p className="text-xs text-[#A5B3CC] truncate">{user.email}</p>
                    </div>
                    <div className="p-1">
                      <button
                        onClick={() => { connect(); setDropdownOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#1a2d4a] rounded-xl transition-colors"
                      >
                        <RefreshCw size={14} /> Reauthorize
                      </button>
                      <button
                        onClick={() => { disconnect(); setDropdownOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#EF4444] hover:bg-[#EF4444]/10 rounded-xl transition-colors"
                      >
                        <LogOut size={14} /> Disconnect Gmail
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Button size="sm" loading={isConnecting} onClick={connect}>
              Connect Gmail
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
