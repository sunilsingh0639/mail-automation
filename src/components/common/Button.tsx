import React from 'react';
import { motion } from 'framer-motion';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({ variant = 'primary', size = 'md', loading, icon, children, className = '', disabled, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0B1529] disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-gradient-to-r from-[#2878ED] to-[#10B9D4] text-white hover:opacity-90 focus:ring-[#2878ED] shadow-lg shadow-blue-500/20',
    secondary: 'bg-[#13223D] text-[#F1F5FF] border border-[rgba(148,163,184,0.18)] hover:bg-[#1a2d4a] focus:ring-[#2878ED]',
    danger: 'bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444]/20 focus:ring-[#EF4444]',
    ghost: 'text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D] focus:ring-[#2878ED]',
    outline: 'border border-[rgba(148,163,184,0.18)] text-[#F1F5FF] hover:border-[#2878ED] hover:text-[#2878ED] focus:ring-[#2878ED]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {loading ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : icon}
      {children}
    </motion.button>
  );
}
