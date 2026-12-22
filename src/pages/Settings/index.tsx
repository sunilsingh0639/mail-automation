import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, RefreshCw, LogOut, Save, Trash2, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../database/db';
import { historyRepository } from '../../database/history.repository';
import { resumeRepository } from '../../database/resume.repository';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export default function Settings() {
  const { user, isConnecting, connect, disconnect } = useAuth();
  const [senderName, setSenderName] = useState('');
  const [duplicateProtection, setDuplicateProtection] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClearResume, setConfirmClearResume] = useState(false);

  useEffect(() => {
    db.appSettings.toCollection().first().then(s => {
      if (s) { setSenderName(s.senderName); setDuplicateProtection(s.duplicateProtection); }
    });
  }, []);

  const saveSettings = async () => {
    const existing = await db.appSettings.toCollection().first();
    const data = { senderName, duplicateProtection, emailSignature: '', theme: 'dark' as const, updatedAt: new Date() };
    if (existing?.id) await db.appSettings.update(existing.id, data);
    else await db.appSettings.add(data);
    toast.success('Settings saved');
  };

  const exportHistory = async () => {
    const all = await historyRepository.getAll();
    const data = all.map(h => ({
      Email: h.recipientEmail,
      Subject: h.subject,
      Status: h.status,
      'Resume File': h.resumeFileName,
      'Gmail ID': h.gmailMessageId || '',
      'Sent At': h.sentAt ? new Date(h.sentAt).toLocaleString() : '',
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'History');
    XLSX.writeFile(wb, `careermailer-history-${Date.now()}.xlsx`);
    toast.success('History exported');
  };

  const handleResetAll = async () => {
    await db.emailHistory.clear();
    await db.emailBatches.clear();
    await db.resumes.clear();
    await db.mailTemplates.clear();
    await db.appSettings.clear();
    disconnect();
    setConfirmReset(false);
    toast.success('All data cleared');
  };

  const handleClearResume = async () => {
    const r = await resumeRepository.getActive();
    if (r?.id) await resumeRepository.delete(r.id);
    setConfirmClearResume(false);
    toast.success('Resume deleted');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-xl font-bold text-[#F1F5FF]" style={{ fontFamily: 'Manrope, sans-serif' }}>Settings</h2>

      {/* Gmail Account */}
      <Card className="p-5">
        <h3 className="font-semibold text-[#F1F5FF] mb-4">Gmail Account</h3>
        {user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-[#0B1529] rounded-xl">
              <img src={user.picture} alt={user.name} className="w-10 h-10 rounded-full ring-2 ring-[#22C55E]/40" />
              <div>
                <p className="font-medium text-[#F1F5FF]">{user.name}</p>
                <p className="text-sm text-[#A5B3CC]">{user.email}</p>
              </div>
              <div className="ml-auto flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-[#22C55E] shadow-[0_0_6px_#22C55E]" />
                <span className="text-xs text-[#22C55E]">Connected</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} loading={isConnecting} onClick={connect}>Reauthorize</Button>
              <Button variant="danger" size="sm" icon={<LogOut size={14} />} onClick={disconnect}>Disconnect</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-[#EF4444]">
              <WifiOff size={16} /> Gmail not connected
            </div>
            <Button icon={<Wifi size={16} />} loading={isConnecting} onClick={connect}>Connect Gmail Account</Button>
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
          <div className="flex items-center justify-between p-3 bg-[#0B1529] rounded-xl">
            <div>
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
        <h3 className="font-semibold text-[#F1F5FF] mb-4">Local Data Management</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-[#0B1529] rounded-xl">
            <div>
              <p className="text-sm font-medium text-[#F1F5FF]">Export Email History</p>
              <p className="text-xs text-[#A5B3CC]">Download all history as Excel file</p>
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
          <div className="flex items-center justify-between p-3 bg-[#EF4444]/5 border border-[#EF4444]/20 rounded-xl">
            <div>
              <p className="text-sm font-medium text-[#EF4444]">Reset All Application Data</p>
              <p className="text-xs text-[#A5B3CC]">Clears all templates, resumes, history, and settings</p>
            </div>
            <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setConfirmReset(true)}>Reset</Button>
          </div>
        </div>
        <p className="text-xs text-[#A5B3CC] mt-3">
          ⚠️ Clearing browser data or storage may also remove locally saved templates, resumes, and email history.
        </p>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        title="Reset All Data"
        message="This will permanently delete all templates, resumes, email history, and settings. This action cannot be undone."
        confirmLabel="Reset Everything"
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
    </div>
  );
}
