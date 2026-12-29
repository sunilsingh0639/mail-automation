import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { jobAutomationService } from '../../services/job-automation.service';
import type { JobPreference } from '../../types/job-automation';
import toast from 'react-hot-toast';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Remote', 'Internship', 'Freelance'];

function TagInput({ label, values, onChange, onDraftChange, placeholder }: {
  label: string; values: string[]; onChange: (v: string[]) => void; onDraftChange: (v: string) => void; placeholder: string;
}) {
  const [input, setInput] = useState('');
  const add = () => {
    const v = input.trim();
    if (v && !values.includes(v)) { onChange([...values, v]); setInput(''); onDraftChange(''); }
  };
  return (
    <div>
      <label className="block text-sm font-medium text-[#A5B3CC] mb-2">{label}</label>
      <div className="flex flex-wrap gap-2 mb-2">
        {values.map(v => (
          <span key={v} className="flex items-center gap-1 break-all px-2.5 py-1 bg-violet-600/20 border border-violet-500/30 rounded-lg text-xs text-violet-300">
            {v}
            <button onClick={() => onChange(values.filter(x => x !== v))} aria-label={`Remove ${v}`} className="flex min-h-11 min-w-11 flex-shrink-0 items-center justify-center hover:text-white"><X size={12} /></button>
          </span>
        ))}
      </div>
      <div className="flex min-w-0 gap-2">
        <input
          value={input}
          onChange={e => { setInput(e.target.value); onDraftChange(e.target.value); }}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
          onBlur={() => { if (input.trim()) onDraftChange(input); }}
          placeholder={placeholder}
          className="flex-1 bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-violet-500"
        />
        <button onClick={add} aria-label={`Add ${label}`} className="flex h-11 w-11 flex-shrink-0 items-center justify-center bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-colors">
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

const DEFAULT_PREF: Omit<JobPreference, 'id'> = {
  jobTitles: [], locations: [], keywords: [], excludeKeywords: [],
  jobTypes: [], minExperienceYears: 0, maxExperienceYears: 10,
  countryCode: 'in', autoApplyEnabled: false, dailyApplicationLimit: 10
};

export default function JobPreferencesPage() {
  const [pref, setPref] = useState<Omit<JobPreference, 'id'>>(DEFAULT_PREF);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [drafts, setDrafts] = useState({ jobTitles: '', locations: '', keywords: '', excludeKeywords: '' });

  useEffect(() => {
    jobAutomationService.getPreferences()
      .then(p => { if (p) setPref(p); })
      .catch(() => toast.error('Failed to load preferences'))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const mergeDraft = (values: string[], draft: string) => {
        const value = draft.trim();
        return value && !values.includes(value) ? [...values, value] : values;
      };
      const payload = {
        ...pref,
        jobTitles: mergeDraft(pref.jobTitles, drafts.jobTitles),
        locations: mergeDraft(pref.locations, drafts.locations),
        keywords: mergeDraft(pref.keywords, drafts.keywords),
        excludeKeywords: mergeDraft(pref.excludeKeywords, drafts.excludeKeywords),
        countryCode: (pref.countryCode || 'in').trim().toLowerCase()
      };
      await jobAutomationService.savePreferences(payload);
      toast.success('Preferences saved');
    } catch (e: any) {
      toast.error(e.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="min-w-0 space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-[#F1F5FF]">Job Preferences</h1>
        <p className="text-sm text-[#8899BB] mt-1">Define what jobs to match against your hiring posts.</p>
      </div>

      <div className="min-w-0 bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-4 space-y-5 sm:p-5">
        <TagInput label="Job Titles" values={pref.jobTitles} onChange={v => setPref(p => ({ ...p, jobTitles: v }))} onDraftChange={v => setDrafts(d => ({ ...d, jobTitles: v }))} placeholder="e.g. Software Engineer" />
        <TagInput label="Preferred Locations" values={pref.locations} onChange={v => setPref(p => ({ ...p, locations: v }))} onDraftChange={v => setDrafts(d => ({ ...d, locations: v }))} placeholder="e.g. Bangalore, Remote" />
        <TagInput label="Keywords to Match" values={pref.keywords} onChange={v => setPref(p => ({ ...p, keywords: v }))} onDraftChange={v => setDrafts(d => ({ ...d, keywords: v }))} placeholder="e.g. React, Node.js" />
        <TagInput label="Keywords to Exclude" values={pref.excludeKeywords} onChange={v => setPref(p => ({ ...p, excludeKeywords: v }))} onDraftChange={v => setDrafts(d => ({ ...d, excludeKeywords: v }))} placeholder="e.g. Senior, 10+ years" />

        <div>
          <label className="block text-sm font-medium text-[#A5B3CC] mb-2">Job Types</label>
          <div className="flex flex-wrap gap-2">
            {JOB_TYPES.map(t => (
              <button
                key={t}
                onClick={() => setPref(p => ({
                  ...p,
                  jobTypes: p.jobTypes.includes(t) ? p.jobTypes.filter(x => x !== t) : [...p.jobTypes, t]
                }))}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  pref.jobTypes.includes(t)
                    ? 'bg-violet-600/20 border-violet-500/30 text-violet-300'
                    : 'bg-[#0A1628] border-[rgba(148,163,184,0.15)] text-[#8899BB] hover:text-[#F1F5FF]'
                }`}
              >{t}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[#A5B3CC] mb-2">Min Experience (years)</label>
            <input type="number" min={0} max={20} step={0.5} value={pref.minExperienceYears}
              onChange={e => setPref(p => ({ ...p, minExperienceYears: +e.target.value }))}
              className="w-full bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-violet-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#A5B3CC] mb-2">Max Experience (years)</label>
            <input type="number" min={0} max={30} step={0.5} value={pref.maxExperienceYears}
              onChange={e => setPref(p => ({ ...p, maxExperienceYears: +e.target.value }))}
              className="w-full bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-violet-500" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#A5B3CC] mb-2">Country Code</label>
          <input
            type="text"
            maxLength={2}
            autoCapitalize="characters"
            value={pref.countryCode}
            onChange={e => setPref(p => ({ ...p, countryCode: e.target.value.toLowerCase() }))}
            placeholder="in"
            className="w-full bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-violet-500"
          />
          <p className="text-xs text-[#8899BB] mt-1">Use a two-letter ISO country code; for example, in or us.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#A5B3CC] mb-2">Daily Application Limit</label>
          <input type="number" min={1} max={50} value={pref.dailyApplicationLimit}
            onChange={e => setPref(p => ({ ...p, dailyApplicationLimit: +e.target.value }))}
            className="w-full bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-violet-500" />
        </div>
      </div>

      <button
        onClick={save}
        disabled={saving}
        className="min-h-11 w-full px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-xl font-medium transition-colors sm:w-auto"
      >
        {saving ? 'Saving...' : 'Save Preferences'}
      </button>
    </div>
  );
}
