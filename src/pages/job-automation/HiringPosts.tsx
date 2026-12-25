import React, { useEffect, useState, useRef } from 'react';
import { Plus, Trash2, Play, Upload, FileSpreadsheet, Image as ImageIcon, ExternalLink } from 'lucide-react';
import { jobAutomationService } from '../../services/job-automation.service';
import type { HiringPost } from '../../types/job-automation';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import { createWorker } from 'tesseract.js';

const STATUS_COLORS: Record<string, string> = {
  New: 'bg-blue-500/20 text-blue-400',
  Reviewed: 'bg-yellow-500/20 text-yellow-400',
  Applied: 'bg-green-500/20 text-green-400',
  Ignored: 'bg-[#13223D] text-[#8899BB]',
};

const EMPTY_FORM = { title: '', companyName: '', location: '', jobType: '', description: '', contactEmail: '', sourceUrl: '', source: 'Manual' };

export default function HiringPostsPage() {
  const [posts, setPosts] = useState<HiringPost[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [matching, setMatching] = useState<number | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const res = await jobAutomationService.getHiringPosts(p);
      setPosts(res.items); setTotal(res.total); setPage(p);
    } catch { toast.error('Failed to load hiring posts'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!form.title.trim() || !form.companyName.trim()) return toast.error('Title and company are required');
    setSaving(true);
    try {
      await jobAutomationService.createHiringPost(form);
      toast.success('Hiring post added');
      setShowForm(false); setForm(EMPTY_FORM); load();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const remove = async (id: number) => {
    try { await jobAutomationService.deleteHiringPost(id); load(); toast.success('Removed'); }
    catch { toast.error('Failed to remove'); }
  };

  const runMatch = async (id: number) => {
    setMatching(id);
    try {
      const r = await jobAutomationService.runMatching(id);
      toast.success(`${r.newDiscoveries} new job(s) discovered`);
    } catch (e: any) { toast.error(e.message); }
    finally { setMatching(null); }
  };

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf); const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: any[] = XLSX.utils.sheet_to_json(ws, { defval: '' });
      let added = 0;
      for (const row of rows) {
        const title = row['Title'] || row['title'] || row['Job Title'] || '';
        const company = row['Company'] || row['company'] || row['Company Name'] || '';
        if (!title || !company) continue;
        await jobAutomationService.createHiringPost({
          title, companyName: company,
          location: row['Location'] || row['location'] || '',
          contactEmail: row['Email'] || row['email'] || row['Contact Email'] || '',
          jobType: row['Job Type'] || row['type'] || '',
          description: row['Description'] || row['description'] || '',
          source: 'CSV'
        });
        added++;
      }
      toast.success(`${added} hiring post(s) imported`);
      load();
    } catch { toast.error('CSV import failed'); }
    finally { e.target.value = ''; }
  };

  const handleOcrImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setOcrLoading(true);
    try {
      const worker = await createWorker('eng');
      const url = URL.createObjectURL(file);
      const { data: { text } } = await worker.recognize(url);
      await worker.terminate(); URL.revokeObjectURL(url);

      // Simple extraction: look for email in OCR text
      const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      setForm({
        ...EMPTY_FORM,
        title: lines[0] || 'Extracted from image',
        companyName: lines[1] || '',
        contactEmail: emailMatch?.[0] || '',
        description: text.slice(0, 500),
        source: 'OCR'
      });
      setShowForm(true);
      toast.success('Text extracted — review and save');
    } catch { toast.error('OCR extraction failed'); }
    finally { setOcrLoading(false); e.target.value = ''; }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-[#F1F5FF]">Hiring Posts</h1>
          <p className="text-sm text-[#8899BB] mt-0.5">{total} posts</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={handleOcrImport} />
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleCsvImport} />
          <button onClick={() => imgRef.current?.click()} disabled={ocrLoading}
            className="flex min-h-11 items-center justify-center gap-1.5 px-3 py-2 bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] text-[#A5B3CC] hover:text-[#F1F5FF] rounded-xl text-sm transition-colors">
            <ImageIcon size={14} />{ocrLoading ? 'Scanning...' : 'OCR'}
          </button>
          <button onClick={() => fileRef.current?.click()}
            className="flex min-h-11 items-center justify-center gap-1.5 px-3 py-2 bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] text-[#A5B3CC] hover:text-[#F1F5FF] rounded-xl text-sm transition-colors">
            <FileSpreadsheet size={14} /> Import
          </button>
          <button onClick={() => setShowForm(true)}
            className="flex min-h-11 items-center justify-center gap-1.5 px-3 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm transition-colors">
            <Plus size={14} /> Add Post
          </button>
        </div>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="bg-[#0F1E35] border border-violet-500/30 rounded-xl p-4 space-y-4 sm:p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF]">New Hiring Post</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'title', label: 'Job Title *', placeholder: 'e.g. Frontend Developer' },
              { key: 'companyName', label: 'Company Name *', placeholder: 'e.g. Acme Corp' },
              { key: 'location', label: 'Location', placeholder: 'e.g. Bangalore' },
              { key: 'jobType', label: 'Job Type', placeholder: 'e.g. Full-time' },
              { key: 'contactEmail', label: 'Contact Email', placeholder: 'hr@company.com' },
              { key: 'sourceUrl', label: 'Source URL', placeholder: 'https://...' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-[#A5B3CC] mb-1">{f.label}</label>
                <input value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  className="w-full bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-violet-500" />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A5B3CC] mb-1">Description</label>
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              rows={3} placeholder="Job description..."
              className="w-full bg-[#0A1628] border border-[rgba(148,163,184,0.15)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] placeholder-[#8899BB] focus:outline-none focus:border-violet-500 resize-none" />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button onClick={submit} disabled={saving}
              className="min-h-11 w-full px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors sm:w-auto">
              {saving ? 'Saving...' : 'Save Post'}
            </button>
            <button onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
              className="min-h-11 w-full px-4 py-2 bg-[#0A1628] border border-[rgba(148,163,184,0.15)] text-[#A5B3CC] hover:text-[#F1F5FF] rounded-xl text-sm transition-colors sm:w-auto">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="w-7 h-7 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 text-[#8899BB]">
          <Upload size={32} className="mx-auto mb-3 opacity-40" />
          <p>No hiring posts yet. Add one manually, import from CSV, or use OCR.</p>
        </div>
      ) : (
        <div className="bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl overflow-hidden">
          <div className="max-w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgba(148,163,184,0.08)]">
                {['Title', 'Company', 'Location', 'Contact', 'Source', 'Status', ''].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-[#8899BB]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {posts.map(p => (
                <tr key={p.id} className="border-b border-[rgba(148,163,184,0.06)] hover:bg-[#13223D]/40 transition-colors">
                  <td className="break-words px-4 py-3 text-[#F1F5FF] font-medium">{p.title}</td>
                  <td className="px-4 py-3 text-[#A5B3CC]">{p.companyName}</td>
                  <td className="px-4 py-3 text-[#8899BB]">{p.location || '—'}</td>
                  <td className="break-all px-4 py-3 text-[#8899BB]">{p.contactEmail || '—'}</td>
                  <td className="px-4 py-3 text-[#8899BB]">{p.source}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[p.status] || 'bg-[#13223D] text-[#8899BB]'}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {p.sourceUrl && (
                        <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-[#8899BB] hover:text-[#F1F5FF] hover:bg-[#13223D] transition-colors">
                          <ExternalLink size={13} />
                        </a>
                      )}
                      <button onClick={() => runMatch(p.id)} disabled={matching === p.id} aria-label={`Run matching for ${p.title}`}
                        className="flex h-11 w-11 items-center justify-center rounded-lg text-violet-400 hover:text-violet-300 hover:bg-violet-500/10 transition-colors" title="Run matching">
                        <Play size={13} />
                      </button>
                      <button onClick={() => remove(p.id)} aria-label={`Remove ${p.title}`}
                        className="flex h-11 w-11 items-center justify-center rounded-lg text-[#8899BB] hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          {total > 20 && (
            <div className="flex flex-col gap-2 px-4 py-3 border-t border-[rgba(148,163,184,0.08)] sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs text-[#8899BB]">Page {page} of {Math.ceil(total / 20)}</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => load(page - 1)}
                  className="min-h-11 min-w-11 px-3 py-1 text-xs bg-[#0A1628] border border-[rgba(148,163,184,0.15)] text-[#A5B3CC] rounded-lg disabled:opacity-40">Prev</button>
                <button disabled={page * 20 >= total} onClick={() => load(page + 1)}
                  className="min-h-11 min-w-11 px-3 py-1 text-xs bg-[#0A1628] border border-[rgba(148,163,184,0.15)] text-[#A5B3CC] rounded-lg disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
