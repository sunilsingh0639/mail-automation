import React, { useEffect, useState } from 'react';
import { jobAutomationService } from '../../services/job-automation.service';
import type { AutomationSettings } from '../../types/job-automation';
import toast from 'react-hot-toast';

const CRON_PRESETS = [
  { label: 'Daily at 9 AM', value: '0 9 * * *' },
  { label: 'Daily at 6 PM', value: '0 18 * * *' },
  { label: 'Twice daily (9 AM & 6 PM)', value: '0 9,18 * * *' },
  { label: 'Weekdays at 9 AM', value: '0 9 * * 1-5' },
  { label: 'Custom', value: 'custom' },
];

const DEFAULT: AutomationSettings = {
  isEnabled: false, setupCompleted: false,
  scheduleCron: '0 9 * * *', maxDailyApplications: 10,
  requireApprovalBeforeSend: true, notificationEmail: ''
};

export default function AutomationSettingsPage() {
  const [settings, setSettings] = useState<AutomationSettings>(DEFAULT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cronMode, setCronMode] = useState<'preset' | 'custom'>('preset');

  useEffect(() => {
    jobAutomationService.getSettings()
      .then(s => { if (s) setSettings(s); })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const saved = await jobAutomationService.saveSettings(settings);
      setSettings(saved);
      toast.success('Automation settings saved');
    } catch (e: any) { toast.error(e.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-w-0 space-y-6 max-w-xl">
      <div>
        <h1 className="text-xl font-bold text-[#F1F5FF]">Automation Settings</h1>
        <p className="text-sm text-[#8899BB] mt-1">Configure how Smart Job Automation behaves.</p>
      </div>

      <div className="min-w-0 bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-4 space-y-5 sm:p-5">
        <div className="flex items-start justify-between gap-3 sm:items-center">
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#F1F5FF]">Enable Automation</p>
            <p className="text-xs text-[#8899BB] mt-0.5">Allow scheduled matching and auto-discovery</p>
          </div>
          <button
            onClick={() => setSettings(s => ({ ...s, isEnabled: !s.isEnabled }))}
            className={`relative w-11 h-6 rounded-full transition-colors ${settings.isEnabled ? 'bg-violet-600' : 'bg-[#13223D]'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${settings.isEnabled ? 'translate-x-5' : ''}`} />
          </button>
        </div>

        <div className="flex items-start justify-between gap-3 sm:items-center">
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#F1F5FF]">Require Approval Before Sending</p>
            <p className="text-xs text-[#8899BB] mt-0.5">Manually approve each discovered job before application is sent</p>
          </div>
          <button
            onClick={() => setSettings(s => ({ ...s, requireApprovalBeforeSend: !s.requireApprovalBeforeSend }))}
            className={`relative w-11 h-6 rounded-full transition-colors ${settings.requireApprovalBeforeSend ? 'bg-violet-600' : 'bg-[#13223D]'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${settings.requireApprovalBeforeSend ? 'translate-x-5' : ''}`} />
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#A5B3CC] mb-2">Max Daily Applications</label>
          <input type="number" min={1} max={50} value={settings.maxDailyApplications}
            onChange={e => setSettings(s => ({ ...s, maxDailyApplications: +e.target.value }))}
            className="w-full bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-violet-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#A5B3CC] mb-2">Matching Schedule</label>
          <select
            value={CRON_PRESETS.find(p => p.value === settings.scheduleCron) ? settings.scheduleCron : 'custom'}
            onChange={e => {
              if (e.target.value === 'custom') { setCronMode('custom'); }
              else { setCronMode('preset'); setSettings(s => ({ ...s, scheduleCron: e.target.value })); }
            }}
            className="w-full bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-violet-500 mb-2"
          >
            {CRON_PRESETS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
          {cronMode === 'custom' && (
            <input value={settings.scheduleCron}
              onChange={e => setSettings(s => ({ ...s, scheduleCron: e.target.value }))}
              placeholder="Cron expression e.g. 0 9 * * *"
              className="w-full bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-violet-500" />
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#A5B3CC] mb-2">Notification Email (optional)</label>
          <input type="email" value={settings.notificationEmail || ''}
            onChange={e => setSettings(s => ({ ...s, notificationEmail: e.target.value }))}
            placeholder="Receive automation summary emails"
            className="w-full bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-violet-500" />
        </div>
      </div>

      <button onClick={save} disabled={saving}
        className="min-h-11 w-full px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-xl font-medium transition-colors sm:w-auto">
        {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}
