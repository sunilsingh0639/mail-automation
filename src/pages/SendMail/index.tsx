import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Type, Image, FileSpreadsheet, Send, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { mailTemplateService } from '../../services/mail-template.service';
import { resumeService } from '../../services/resume.service';
import { mailService } from '../../services/mail.service';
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
  const { smtpStatus, openSmtpWizard } = useAuth();
  const [tab, setTab] = useState<TabId>('manual');
  const [manualText, setManualText] = useState('');
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [template, setTemplate] = useState<MailTemplate | null>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [progress, setProgress] = useState<SendingProgress | null>(null);
  const [isSending, setIsSending] = useState(false);
  const sendingRef = useRef(false);
  const idempotencyKeyRef = useRef<{ key: string; payload: string } | null>(null);

  useEffect(() => {
    Promise.all([mailTemplateService.list(), resumeService.list()]).then(([templates, resumes]) => {
      const t = templates.data?.find((item: any) => item.isDefault) || templates.data?.[0];
      const r = resumes.data?.slice().sort((a: any, b: any) =>
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())[0];
      if (t) setTemplate({
        id: t.id, subject: t.emailSubject, bodyHtml: t.emailBodyHtml, bodyText: t.emailBodyPlainText,
        version: 1, createdAt: new Date(t.createdDate), updatedAt: new Date(t.updatedDate),
      });
      if (r) setResume({
        id: r.id, fileName: r.originalFileName, fileType: r.contentType, fileSize: r.fileSize,
        fileBlob: new Blob(), version: r.version, isActive: r.isActive,
        uploadedAt: new Date(r.uploadedAt), updatedAt: new Date(r.updatedDate),
      });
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
    if (!smtpStatus?.isConfigured) { openSmtpWizard(); toast.error('SMTP sender is not configured.'); return; }
    if (!resume) { toast.error('Please upload a resume first'); navigate('/resume'); return; }
    if (!template) { toast.error('Please create an email template first'); navigate('/template'); return; }
    const selected = recipients.filter(r => r.isSelected && r.isValid);
    if (!selected.length) { toast.error('Please select at least one valid recipient'); return; }

    setShowPreview(true);
  };

  const startSending = async () => {
    setShowPreview(false);
    if (!smtpStatus?.isConfigured || !resume || !template) return;
    const selected = recipients.filter(r => r.isSelected && r.isValid);
    if (sendingRef.current) { toast.error('Sending already in progress'); return; }
    sendingRef.current = true;
    setIsSending(true);

    setProgress({ total: selected.length, sent: 0, failed: 0, remaining: selected.length, status: 'running', percentage: 0 });

    try {
      const payload = {
        recipients: selected.map(r => r.email),
        templateId: template.id,
        resumeId: resume.id,
        subject: template.subject,
        bodyHtml: template.bodyHtml,
        bodyText: template.bodyText,
      };
      const serializedPayload = JSON.stringify(payload);
      const idempotencyKey = idempotencyKeyRef.current?.payload === serializedPayload
        ? idempotencyKeyRef.current.key
        : crypto.randomUUID();
      idempotencyKeyRef.current = { key: idempotencyKey, payload: serializedPayload };
      const response = selected.length === 1
        ? await mailService.send(payload, idempotencyKey)
        : await mailService.sendBatch(payload, idempotencyKey);
      idempotencyKeyRef.current = null;
      const result = response.data;
      setProgress({
        total: result.totalRecipients,
        sent: result.sentCount,
        failed: result.failedCount + result.unknownCount,
        remaining: result.pendingCount,
        status: result.pendingCount > 0 ? 'cancelled' : 'completed',
        percentage: Math.round(((result.sentCount + result.failedCount + result.unknownCount) / result.totalRecipients) * 100),
      });
      if (result.unknownCount > 0) toast.error('Some submission outcomes are unknown. Check Email History before retrying.');
      else if (result.failedCount > 0 || result.pendingCount > 0) toast.error('Some emails failed or remain pending. Check Email History.');
      else toast.success('Email submission completed');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Email submission failed. Retry with the same request.');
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
    <div className="mx-auto min-w-0 max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-[#F1F5FF]" style={{ fontFamily: 'Manrope, sans-serif' }}>Send Mail</h2>
        <Button
          className="w-full sm:w-auto"
          icon={<Send size={16} />}
          disabled={!selectedCount || isSending || !smtpStatus?.isConfigured}
          loading={isSending}
          onClick={handleSend}
        >
          Send {selectedCount > 0 ? `(${selectedCount})` : ''} Emails
        </Button>
      </div>

      {/* Warnings */}
      {!smtpStatus?.isConfigured && (
        <div className="flex flex-wrap items-center gap-3 p-4 bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-xl text-sm text-[#EF4444]">
          <AlertCircle size={16} />
          <span className="min-w-0 flex-1">SMTP sender is not configured.</span>
          <button className="min-h-11 underline" onClick={openSmtpWizard}>Configure SMTP</button>
        </div>
      )}
      {!resume && (
        <div className="flex flex-wrap items-center gap-3 p-4 bg-[#F59E0B]/10 border border-[#F59E0B]/20 rounded-xl text-sm text-[#F59E0B]">
          <AlertCircle size={16} /> <span>No resume uploaded.</span> <button className="min-h-11 underline" onClick={() => navigate('/resume')}>Upload resume</button>
        </div>
      )}

      {/* Progress panel */}
      {progress && (
        <SendingProgressPanel
          progress={progress}
          onPause={() => setProgress(p => p ? { ...p, status: 'paused' } : p)}
          onResume={() => setProgress(p => p ? { ...p, status: 'running' } : p)}
          onCancel={() => setProgress(p => p ? { ...p, status: 'cancelled' } : p)}
        />
      )}

      {/* Input tabs */}
      <Card className="overflow-hidden">
        <div role="tablist" aria-label="Recipient import method" className="flex max-w-full overflow-x-auto border-b border-[rgba(148,163,184,0.1)]">
          {tabs.map(t => (
            <button
              key={t.id}
              id={`recipient-tab-${t.id}`}
              role="tab"
              aria-selected={tab === t.id}
              aria-controls={`recipient-import-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`flex min-h-12 flex-shrink-0 items-center gap-2 px-3 sm:px-4 py-3 text-sm font-medium transition-colors ${
                tab === t.id
                  ? 'text-[#2878ED] border-b-2 border-[#2878ED] bg-[#2878ED]/5'
                  : 'text-[#A5B3CC] hover:text-[#F1F5FF]'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <div id={`recipient-import-${tab}`} role="tabpanel" aria-labelledby={`recipient-tab-${tab}`} className="min-w-0 p-3 sm:p-5">
          {tab === 'manual' && (
            <div className="space-y-3">
              <textarea
                value={manualText}
                onChange={e => setManualText(e.target.value)}
                placeholder="Enter email addresses separated by commas, semicolons, or new lines..."
                className="w-full h-32 bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl px-4 py-3 text-[#F1F5FF] placeholder-[#A5B3CC]/50 focus:outline-none focus:border-[#2878ED] resize-none text-sm"
              />
              <Button className="w-full sm:w-auto" icon={<Type size={16} />} onClick={handleManualAdd}>Add to List</Button>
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
        <Card className="min-w-0 p-3 sm:p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-4">Recipients ({recipients.length})</h3>
          <RecipientTable recipients={recipients} onChange={setRecipients} />
        </Card>
      )}

      {/* Preview dialog */}
      {showPreview && template && resume && smtpStatus?.isConfigured && smtpStatus.senderEmail && (
        <EmailPreviewDialog
          open={showPreview}
          template={template}
          resume={resume}
          recipients={recipients}
          senderEmail={smtpStatus.senderEmail}
          onConfirm={startSending}
          onCancel={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}
