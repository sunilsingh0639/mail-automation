import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';
import { Button } from './Button';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', variant = 'danger', onConfirm, onCancel }: ConfirmDialogProps) {
  useBodyScrollLock(open);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCancel}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-2xl p-4 sm:p-6 shadow-2xl"
          >
            <button onClick={onCancel} aria-label="Close dialog" className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center text-[#A5B3CC] hover:text-[#F1F5FF]">
              <X size={18} />
            </button>
            <div className="flex items-start gap-4">
              <div className={`p-2 rounded-xl ${variant === 'danger' ? 'bg-[#EF4444]/10' : 'bg-[#2878ED]/10'}`}>
                <AlertTriangle size={20} className={variant === 'danger' ? 'text-[#EF4444]' : 'text-[#2878ED]'} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-[#F1F5FF] mb-2">{title}</h3>
                <p className="text-sm text-[#A5B3CC]">{message}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
              <Button variant="secondary" size="sm" onClick={onCancel}>{cancelLabel}</Button>
              <Button variant={variant === 'danger' ? 'danger' : 'primary'} size="sm" onClick={onConfirm}>{confirmLabel}</Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
