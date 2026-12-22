import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', glow, onClick }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-2xl ${glow ? 'shadow-lg shadow-blue-500/10' : ''} ${onClick ? 'cursor-pointer hover:border-[#2878ED]/40 transition-colors' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
