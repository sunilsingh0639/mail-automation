export function Badge({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'pending' }) {
  const variants = {
    default: 'bg-[#A5B3CC]/10 text-[#A5B3CC]',
    success: 'bg-[#22C55E]/10 text-[#22C55E]',
    warning: 'bg-[#F59E0B]/10 text-[#F59E0B]',
    error: 'bg-[#EF4444]/10 text-[#EF4444]',
    info: 'bg-[#2878ED]/10 text-[#2878ED]',
    pending: 'bg-[#F59E0B]/10 text-[#F59E0B]',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}

import React from 'react';

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: 'success' | 'error' | 'warning' | 'info' | 'default' | 'pending' }> = {
    sent: { label: 'Sent', variant: 'success' },
    failed: { label: 'Failed', variant: 'error' },
    pending: { label: 'Pending', variant: 'pending' },
    processing: { label: 'Processing', variant: 'info' },
    cancelled: { label: 'Cancelled', variant: 'default' },
    unknown: { label: 'Unknown', variant: 'warning' },
  };
  const { label, variant } = map[status] || { label: status, variant: 'default' };
  return <Badge variant={variant}>{label}</Badge>;
}
