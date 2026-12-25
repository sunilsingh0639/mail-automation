import React, { useEffect, useState } from 'react';
import { Mail, Save, Trash2, Download, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { settingsService } from '../../services/settings.service';
import { resumeService } from '../../services/resume.service';
import { emailHistoryService } from '../../services/email-history.service';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { smtpService } from '../../services/smtp.service';

export default function Settings() {
  const { smtpStatus, signOut, openSmtpWizard, refreshSmtpStatus } = useAuth();
  const [senderName, setSenderName] = useState('');
  const [duplicateProtection, setDuplicateProtection] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClearResume, setConfirmClearResume] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);

  useEffect(() => {
    settingsService.get().then(response => {
      const s = response.data;
      if (s) { setSenderName(s.senderDisplayName || ''); setDuplicateProtection(s.duplicateEmailProtection ?? true); }
    });
  }, []);

  const saveSettings = async () => {
    await settingsService.update({
      senderDisplayName: senderName,
      defaultMailTemplateId: null,
      defaultResumeId: null,
      emailSignature: '',
      duplicateEmailProtection: duplicateProtection,
      emailConfirmationPreferences: true,
    });
    toast.success('Settings saved');
  };

  const exportHistory = async () => {
    window.open(emailHistoryService.exportUrl(), '_blank');
    toast.success('History export started');
  };

  const handleResetAll = async () => {
    try {
      await signOut();
      setConfirmReset(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to sign out.');
    }
  };

  const handleClearResume = async () => {
    const response = await resumeService.list();
    const r = response.data?.find((item: any) => item.isDefault) || response.data?.[0];
    if (r?.id) await resumeService.delete(r.id);
    setConfirmClearResume(false);
    toast.success('Resume deleted');
  };

  const handleDisconnect = async () => {
    await smtpService.disconnect();
    await refreshSmtpStatus();
    setConfirmDisconnect(false);
    toast.success('Gmail SMTP disconnected');
  };

  const testSmtp = async () => {
    try {
      await smtpService.testConnection();
      await refreshSmtpStatus();
      toast.success('Gmail SMTP connection verified');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'SMTP test failed');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-xl font-bold text-[#F1F5FF]" style={{ fontFamily: 'Manrope, sans-serif' }}>Settings</h2>

      {/* SMTP sender */}
      <Card className="p-5">
        <h3 className="font-semibold text-[#F1F5FF] mb-4">SMTP Sender</h3>
        {smtpStatus?.isConfigured ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#0B1529] p-3">
              <p className="text-xs text-[#A5B3CC]">Connected Gmail Address</p>
              <p className="text-sm font-medium text-[#F1F5FF]">{smtpStatus.senderEmail}</p>
              <p className="mt-2 text-xs text-[#22C55E]">SMTP Configured · Ready</p>
              <p className="mt-1 text-xs text-[#A5B3CC]">Sender: {smtpStatus.senderDisplayName}</p>
              <p className="text-xs text-[#A5B3CC]">{smtpStatus.host}:{smtpStatus.port} · {smtpStatus.securityType}</p>
              {smtpStatus.lastTestedAt && <p className="text-xs text-[#A5B3CC]">Last verified: {new Date(smtpStatus.lastTestedAt).toLocaleString()}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={testSmtp}>Test Connection</Button>
              <Button size="sm" onClick={openSmtpWizard}>Update App Password</Button>
              <Button size="sm" variant="danger" onClick={() => setConfirmDisconnect(true)}>Disconnect Gmail</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl bg-[#0B1529] p-3">
              <Mail size={20} className="text-[#EF4444]" />
              <div>
                <p className="text-sm font-medium text-[#F1F5FF]">SMTP Not Configured</p>
                <p className="text-xs text-[#A5B3CC]">{smtpStatus?.requiresReauthentication ? 'Reauthentication Required' : 'Email sending is disabled'}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={openSmtpWizard}>Configure Gmail SMTP</Button>
              <Button size="sm" variant="secondary" onClick={openSmtpWizard}>Setup Instructions</Button>
            </div>
          </div>
        )}
      </Card>

      {/* App Settings */}
      <Card className="p-5">
        <h3 className="font-semibold text-[#F1F5FF] mb-4">Application Settings</h3>
        <div className="space-y-4">
          <Input
            label="Default Sender Display Name"
            value={senderName}
            onChange={e => setSenderName(e.target.value)}
            placeholder="Your Name"
          />
          <div className="flex flex-col items-start justify-between gap-3 p-3 bg-[#0B1529] rounded-xl sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#F1F5FF]">Duplicate Email Protection</p>
              <p className="text-xs text-[#A5B3CC]">Warn before sending to previously contacted recipients</p>
            </div>
            <button
              onClick={() => setDuplicateProtection(!duplicateProtection)}
              className={`w-11 h-6 rounded-full transition-colors relative ${duplicateProtection ? 'bg-[#2878ED]' : 'bg-[#A5B3CC]/30'}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${duplicateProtection ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
          <Button icon={<Save size={16} />} onClick={saveSettings}>Save Settings</Button>
        </div>
      </Card>

      {/* Data Management */}
      <Card className="p-5">
        <h3 className="font-semibold text-[#F1F5FF] mb-4">Data Management</h3>
        <div className="space-y-3">
          <div className="flex flex-col items-start justify-between gap-3 p-3 bg-[#0B1529] rounded-xl sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#F1F5FF]">Export Email History</p>
              <p className="text-xs text-[#A5B3CC]">Download email history as a CSV file</p>
            </div>
            <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={exportHistory}>Export</Button>
          </div>
          <div className="flex items-center justify-between p-3 bg-[#0B1529] rounded-xl">
            <div>
              <p className="text-sm font-medium text-[#F1F5FF]">Clear Uploaded Resume</p>
              <p className="text-xs text-[#A5B3CC]">Remove the currently stored resume</p>
            </div>
            <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setConfirmClearResume(true)}>Clear</Button>
          </div>
          <div className="flex flex-col items-start justify-between gap-3 p-3 bg-[#EF4444]/5 border border-[#EF4444]/20 rounded-xl sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#EF4444]">Sign out</p>
              <p className="text-xs text-[#A5B3CC]">End this application session</p>
            </div>
            <Button variant="danger" size="sm" icon={<LogOut size={14} />} onClick={() => setConfirmReset(true)}>Sign out</Button>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        title="Sign out"
        message="This will end your current application session."
        confirmLabel="Sign out"
        onConfirm={handleResetAll}
        onCancel={() => setConfirmReset(false)}
      />
      <ConfirmDialog
        open={confirmClearResume}
        title="Delete Resume"
        message="Are you sure you want to delete the uploaded resume? You won't be able to send emails without a resume."
        confirmLabel="Delete Resume"
        onConfirm={handleClearResume}
        onCancel={() => setConfirmClearResume(false)}
      />
      <ConfirmDialog
        open={confirmDisconnect}
        title="Disconnect Gmail"
        message="This removes the saved Gmail App Password and disables email sending."
        confirmLabel="Disconnect"
        onConfirm={handleDisconnect}
        onCancel={() => setConfirmDisconnect(false)}
      />
    </div>
  );
}
