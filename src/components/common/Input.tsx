import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export function Input({ label, error, icon, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-[#A5B3CC]">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A5B3CC]">{icon}</span>}
        <input
          className={`w-full bg-[#0B1529] border ${error ? 'border-[#EF4444]' : 'border-[rgba(148,163,184,0.18)]'} rounded-xl px-4 py-2.5 text-[#F1F5FF] placeholder-[#A5B3CC]/50 focus:outline-none focus:border-[#2878ED] focus:ring-1 focus:ring-[#2878ED] transition-colors ${icon ? 'pl-10' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <span className="text-xs text-[#EF4444]">{error}</span>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-[#A5B3CC]">{label}</label>}
      <textarea
        className={`w-full bg-[#0B1529] border ${error ? 'border-[#EF4444]' : 'border-[rgba(148,163,184,0.18)]'} rounded-xl px-4 py-2.5 text-[#F1F5FF] placeholder-[#A5B3CC]/50 focus:outline-none focus:border-[#2878ED] focus:ring-1 focus:ring-[#2878ED] transition-colors resize-none ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-[#EF4444]">{error}</span>}
    </div>
  );
}
