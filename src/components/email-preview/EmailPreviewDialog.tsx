import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, FileText, Users, Eye } from 'lucide-react';
import DOMPurify from 'dompurify';
import { Button } from '../common/Button';
import type { MailTemplate, Resume, Recipient } from '../../types';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface EmailPreviewProps {
  open: boolean;
  template: MailTemplate;
  resume: Resume;
  recipients: Recipient[];
  senderEmail: string;
  onConfirm: () => void;
  onCancel: () => void;
  previewRecipient?: Recipient;
  onPreviewRecipient?: (r: Recipient) => void;
}

export function EmailPreviewDialog({ open, template, resume, recipients, senderEmail, onConfirm, onCancel, previewRecipient, onPreviewRecipient }: EmailPreviewProps) {
  useBodyScrollLock(open);

  const selected = recipients.filter(r => r.isSelected && r.isValid);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative flex max-h-[calc(100dvh-1rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[rgba(148,163,184,0.18)] bg-[#13223D] shadow-2xl sm:max-h-[90dvh]"
          >
            <div className="flex items-center justify-between gap-2 p-3 border-b border-[rgba(148,163,184,0.1)] sm:p-5">
              <h2 className="font-bold text-[#F1F5FF]" style={{ fontFamily: 'Manrope, sans-serif' }}>Confirm & Send</h2>
              <button onClick={onCancel} aria-label="Close preview" className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-[#A5B3CC] hover:text-[#F1F5FF]"><X size={18} /></button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3 space-y-4 sm:p-5">
              {/* Summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#0B1529] rounded-xl">
                  <p className="text-xs text-[#A5B3CC] mb-1">From</p>
                  <p className="text-sm text-[#F1F5FF] truncate">{senderEmail}</p>
                </div>
                <div className="p-3 bg-[#0B1529] rounded-xl">
                  <p className="text-xs text-[#A5B3CC] mb-1">Recipients</p>
                  <p className="text-sm text-[#F1F5FF] flex items-center gap-1"><Users size={14} /> {selected.length} selected</p>
                </div>
                <div className="p-3 bg-[#0B1529] rounded-xl col-span-2">
                  <p className="text-xs text-[#A5B3CC] mb-1">Subject</p>
                  <p className="break-words text-sm text-[#F1F5FF]">{template.subject}</p>
                </div>
                <div className="p-3 bg-[#0B1529] rounded-xl col-span-2">
                  <p className="text-xs text-[#A5B3CC] mb-1 flex items-center gap-1"><FileText size={12} /> Attachment</p>
                  <p className="break-all text-sm text-[#F1F5FF]">{resume.fileName} ({(resume.fileSize / 1024).toFixed(1)} KB)</p>
                </div>
              </div>

              {/* Email body preview */}
              <div className="p-4 bg-[#0B1529] rounded-xl">
                <p className="text-xs text-[#A5B3CC] mb-3 flex items-center gap-1"><Mail size={12} /> Email Body Preview</p>
                <div
                  className="break-words text-sm text-[#F1F5FF] prose prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(template.bodyHtml) }}
                />
              </div>

              {/* Recipients list */}
              <div>
                <p className="text-xs text-[#A5B3CC] mb-2 flex items-center gap-1"><Users size={12} /> Recipients ({selected.length})</p>
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {selected.map(r => (
                    <div key={r.id} className="flex min-w-0 items-center justify-between gap-2 px-3 py-1.5 bg-[#0B1529] rounded-lg">
                      <span className="min-w-0 break-all text-sm text-[#F1F5FF]">{r.email}</span>
                      {onPreviewRecipient && (
                        <button onClick={() => onPreviewRecipient(r)} aria-label={`Preview ${r.email}`} className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-[#A5B3CC] hover:text-[#2878ED]">
                          <Eye size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-[#F59E0B]/10 border border-[#F59E0B]/20 rounded-xl">
                <p className="text-xs text-[#F59E0B]">
                  ⚠️ Each recipient will receive a separate individual email. This action cannot be undone for already-sent emails.
                </p>
              </div>
            </div>

            <div className="flex gap-2 p-3 border-t border-[rgba(148,163,184,0.1)] sm:gap-3 sm:p-5">
              <Button variant="secondary" className="flex-1" onClick={onCancel}>Cancel</Button>
              <Button className="flex-1" onClick={onConfirm}>
                Send {selected.length} Email{selected.length !== 1 ? 's' : ''}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
