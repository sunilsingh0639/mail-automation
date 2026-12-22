import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Type, Image, FileSpreadsheet, Send, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../../context/AuthContext';
import { templateRepository } from '../../database/template.repository';
import { resumeRepository } from '../../database/resume.repository';
import { historyRepository } from '../../database/history.repository';
import { emailQueueService } from '../../services/emailQueue.service';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { OcrUploader } from '../../components/recipients/OcrUploader';
import { ExcelUploader } from '../../components/recipients/ExcelUploader';
import { RecipientTable } from '../../components/recipients/RecipientTable';
import { EmailPreviewDialog } from '../../components/email-preview/EmailPreviewDialog';
import { SendingProgressPanel } from '../../components/email-progress/SendingProgressPanel';
import type { Recipient, MailTemplate, Resume, SendingProgress } from '../../types';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

function parseEmails(text: string): string[] {
  return text.split(/[\n,;]+/).map(e => e.trim().toLowerCase()).filter(e => e.length > 0);
}

function makeRecipient(email: string, source: Recipient['source'], extra?: Partial<Recipient>): Recipient {
  const isValid = EMAIL_REGEX.test(email);
  return {
    id: `${Date.now()}-${Math.random()}`,
    email,
    source,
    isValid,
    isSelected: isValid,
    validationError: isValid ? undefined : 'Invalid email format',
    ...extra,
  };
}

type TabId = 'manual' | 'ocr' | 'excel';

export default function SendMail() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tab, setTab] = useState<TabId>('manual');
  const [manualText, setManualText] = useState('');
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [template, setTemplate] = useState<MailTemplate | null>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [progress, setProgress] = useState<SendingProgress | null>(null);
  const [isSending, setIsSending] = useState(false);
  const sendingRef = useRef(false);

  useEffect(() => {
    Promise.all([templateRepository.getOrCreateDefault(), resumeRepository.getActive()]).then(([t, r]) => {
      setTemplate(t);
      setResume(r || null);
    });
  }, []);

  const addRecipients = (emails: string[], source: Recipient['source'], extras?: Array<{ email: string; companyName?: string; recipientName?: string }>) => {
    setRecipients(prev => {
      const existingEmails = new Set(prev.map(r => r.email.toLowerCase()));
      const newOnes = emails
        .filter(e => !existingEmails.has(e.toLowerCase()))
        .map(e => {
          const extra = extras?.find(x => x.email.toLowerCase() === e.toLowerCase());
          return makeRecipient(e, source, extra ? { companyName: extra.companyName, recipientName: extra.recipientName } : undefined);
        });
      return [...prev, ...newOnes];
    });
  };

  const handleManualAdd = () => {
    const emails = parseEmails(manualText);
    if (!emails.length) { toast.error('No email addresses entered'); return; }
    addRecipients(emails, 'manual');
    setManualText('');
    toast.success(`Added ${emails.length} address(es)`);
  };

  const handleSend = async () => {
    if (!user) { toast.error('Please connect your Gmail account first'); return; }
    if (!resume) { toast.error('Please upload a resume first'); navigate('/resume'); return; }
    if (!template) { toast.error('Please create an email template first'); navigate('/template'); return; }
    const selected = recipients.filter(r => r.isSelected && r.isValid);
    if (!selected.length) { toast.error('Please select at least one valid recipient'); return; }

    // Check for previously sent
    const allHistory = await historyRepository.getAll();
    const sentEmails = new Set(allHistory.filter(h => h.status === 'sent').map(h => h.recipientEmail.toLowerCase()));
    const prevSent = selected.filter(r => sentEmails.has(r.email.toLowerCase()));
    if (prevSent.length > 0) {
      const confirmed = window.confirm(`${prevSent.length} recipient(s) have already received an email. Continue anyway?`);
      if (!confirmed) return;
    }

    setShowPreview(true);
  };

  const startSending = async () => {
    setShowPreview(false);
    if (!user || !resume || !template) return;
    const selected = recipients.filter(r => r.isSelected && r.isValid);
    if (sendingRef.current) { toast.error('Sending already in progress'); return; }
    sendingRef.current = true;
    setIsSending(true);

    const batchId = uuidv4();
    setProgress({ total: selected.length, sent: 0, failed: 0, remaining: selected.length, status: 'running', percentage: 0 });

    try {
      await emailQueueService.sendBatch({
        batchId,
        recipients: selected,
        template,
        resume,
        senderEmail: user.email,
        onProgress: (p) => setProgress({ ...p }),
      });
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'manual', label: 'Manual Entry', icon: <Type size={16} /> },
    { id: 'ocr', label: 'Image OCR', icon: <Image size={16} /> },
    { id: 'excel', label: 'Excel / CSV', icon: <FileSpreadsheet size={16} /> },
  ];

  const selectedCount = recipients.filter(r => r.isSelected && r.isValid).length;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#F1F5FF]" style={{ fontFamily: 'Manrope, sans-serif' }}>Send Mail</h2>
        <Button
          icon={<Send size={16} />}
          disabled={!selectedCount || isSending}
          loading={isSending}
          onClick={handleSend}
        >
          Send {selectedCount > 0 ? `(${selectedCount})` : ''} Emails
        </Button>
      </div>

      {/* Warnings */}
      {!user && (
        <div className="flex items-center gap-3 p-4 bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-xl text-sm text-[#EF4444]">
          <AlertCircle size={16} /> Gmail not connected. <button className="underline" onClick={() => navigate('/settings')}>Connect now</button>
        </div>
      )}
      {!resume && (
        <div className="flex items-center gap-3 p-4 bg-[#F59E0B]/10 border border-[#F59E0B]/20 rounded-xl text-sm text-[#F59E0B]">
          <AlertCircle size={16} /> No resume uploaded. <button className="underline" onClick={() => navigate('/resume')}>Upload resume</button>
        </div>
      )}

      {/* Progress panel */}
      {progress && (
        <SendingProgressPanel
          progress={progress}
          onPause={() => { emailQueueService.pause(); setProgress(p => p ? { ...p, status: 'paused' } : p); }}
          onResume={() => { emailQueueService.resume(); setProgress(p => p ? { ...p, status: 'running' } : p); }}
          onCancel={() => emailQueueService.cancel()}
        />
      )}

      {/* Input tabs */}
      <Card className="overflow-hidden">
        <div className="flex border-b border-[rgba(148,163,184,0.1)]">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                tab === t.id
                  ? 'text-[#2878ED] border-b-2 border-[#2878ED] bg-[#2878ED]/5'
                  : 'text-[#A5B3CC] hover:text-[#F1F5FF]'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <div className="p-5">
          {tab === 'manual' && (
            <div className="space-y-3">
              <textarea
                value={manualText}
                onChange={e => setManualText(e.target.value)}
                placeholder="Enter email addresses separated by commas, semicolons, or new lines..."
                className="w-full h-32 bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl px-4 py-3 text-[#F1F5FF] placeholder-[#A5B3CC]/50 focus:outline-none focus:border-[#2878ED] resize-none text-sm"
              />
              <Button icon={<Type size={16} />} onClick={handleManualAdd}>Add to List</Button>
            </div>
          )}
          {tab === 'ocr' && (
            <OcrUploader onEmailsExtracted={emails => addRecipients(emails, 'ocr')} />
          )}
          {tab === 'excel' && (
            <ExcelUploader onEmailsExtracted={rows => addRecipients(rows.map(r => r.email), 'excel', rows)} />
          )}
        </div>
      </Card>

      {/* Recipient table */}
      {recipients.length > 0 && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-4">Recipients ({recipients.length})</h3>
          <RecipientTable recipients={recipients} onChange={setRecipients} />
        </Card>
      )}

      {/* Preview dialog */}
      {showPreview && template && resume && user && (
        <EmailPreviewDialog
          open={showPreview}
          template={template}
          resume={resume}
          recipients={recipients}
          senderEmail={user.email}
          onConfirm={startSending}
          onCancel={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}
