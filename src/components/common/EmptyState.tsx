import React from 'react';
import { Mail } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2878ED]/20 to-[#10B9D4]/20 flex items-center justify-center mb-4 border border-[#2878ED]/20">
        {icon || <Mail size={28} className="text-[#2878ED]" />}
      </div>
      <h3 className="text-lg font-semibold text-[#F1F5FF] mb-2">{title}</h3>
      {description && <p className="text-sm text-[#A5B3CC] max-w-sm mb-6">{description}</p>}
      {action}
    </div>
  );
}
