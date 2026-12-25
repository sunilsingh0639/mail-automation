import React, { useEffect, useState } from 'react';
import { Search, Download, Trash2, RefreshCw, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { emailHistoryService } from '../../services/email-history.service';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/Badge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import type { EmailHistory, EmailStatus } from '../../types';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

const PAGE_SIZE = 15;

export default function EmailHistoryPage() {
  const [history, setHistory] = useState<EmailHistory[]>([]);
  const [filtered, setFiltered] = useState<EmailHistory[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<EmailStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const [confirmClear, setConfirmClear] = useState(false);
  const [selected, setSelected] = useState<EmailHistory | null>(null);
  useBodyScrollLock(!!selected || confirmClear);

  const load = async () => {
    const response = await emailHistoryService.list(page, PAGE_SIZE, search, statusFilter);
    setHistory((response.data || []).map((h: any) => ({
      id: h.id, batchId: h.batchId, recipientEmail: h.recipientEmail, subject: h.subject, body: h.body || '',
      resumeFileName: h.resumeFileName || '', resumeVersion: h.resumeVersion,
      status: h.submissionStatus.toLowerCase(), messageId: h.messageId,
      errorMessage: h.errorMessage, createdAt: new Date(h.createdDate),
      sentAt: h.sentDate ? new Date(h.sentDate) : undefined,
    })));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let result = history;
    if (search) result = result.filter(h => h.recipientEmail.toLowerCase().includes(search.toLowerCase()) || h.subject.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter !== 'all') result = result.filter(h => h.status === statusFilter);
    setFiltered(result);
    setPage(1);
  }, [history, search, statusFilter]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const exportToExcel = () => {
    window.open(emailHistoryService.exportUrl(search, statusFilter), '_blank');
    toast.success('History export started');
  };

  const handleClear = async () => {
    await Promise.all(history.filter(h => h.id).map(h => emailHistoryService.delete(h.id as number)));
    setHistory([]);
    setConfirmClear(false);
    toast.success('History cleared');
  };

  const statuses: Array<EmailStatus | 'all'> = ['all', 'sent', 'failed', 'pending', 'processing', 'cancelled', 'unknown'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-[#F1F5FF]" style={{ fontFamily: 'Manrope, sans-serif' }}>Email History</h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={load}>Refresh</Button>
          <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={exportToExcel}>Export</Button>
          <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setConfirmClear(true)}>Clear All</Button>
        </div>
      </div>

      <Card className="min-w-0 p-3 sm:p-5">
        <div className="flex min-w-0 flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A5B3CC]" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by email or subject..."
              className="w-full bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl pl-9 pr-4 py-2 text-sm text-[#F1F5FF] placeholder-[#A5B3CC]/50 focus:outline-none focus:border-[#2878ED]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as EmailStatus | 'all')}
            className="bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-[#2878ED]"
          >
            {statuses.map(s => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>

        {filtered.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[rgba(148,163,184,0.1)]">
                    {['Recipient', 'Subject', 'Resume', 'Date', 'Status', 'SMTP Message ID', 'Actions'].map(h => (
                      <th key={h} className="text-left py-2.5 px-3 text-xs font-medium text-[#A5B3CC]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map(item => (
                    <tr key={item.id} className="border-b border-[rgba(148,163,184,0.05)] hover:bg-[#0B1529]/50 transition-colors">
                      <td className="py-2.5 px-3 text-[#F1F5FF] max-w-[160px] truncate">{item.recipientEmail}</td>
                      <td className="py-2.5 px-3 text-[#A5B3CC] max-w-[180px] truncate">{item.subject}</td>
                      <td className="py-2.5 px-3 text-[#A5B3CC] max-w-[120px] truncate">{item.resumeFileName}</td>
                      <td className="py-2.5 px-3 text-[#A5B3CC] whitespace-nowrap">{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td className="py-2.5 px-3"><StatusBadge status={item.status} /></td>
                      <td className="py-2.5 px-3 text-[#A5B3CC] font-mono text-xs max-w-[100px] truncate">{item.messageId || '—'}</td>
                      <td className="py-2.5 px-3">
                        <button onClick={() => setSelected(item)} className="p-1.5 text-[#A5B3CC] hover:text-[#2878ED] transition-colors">
                          <Info size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-[rgba(148,163,184,0.1)] sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#A5B3CC]">
                  Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
                </p>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)} icon={<ChevronLeft size={14} />}>Prev</Button>
                  <Button variant="secondary" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next <ChevronRight size={14} /></Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <EmptyState title="No Email History" description="Your sent email history will appear here after you start sending emails." />
        )}
      </Card>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-2 sm:p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSelected(null)} />
          <div className="relative my-auto max-h-[calc(100dvh-1rem)] w-full max-w-lg overflow-y-auto bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-2xl p-4 sm:max-h-[90dvh] sm:p-6 shadow-2xl">
            <h3 className="font-bold text-[#F1F5FF] mb-4">Email Details</h3>
            <div className="space-y-3 text-sm">
              {[
                ['Recipient', selected.recipientEmail],
                ['Subject', selected.subject],
                ['Status', selected.status],
                ['Resume', `${selected.resumeFileName} (v${selected.resumeVersion})`],
                ['SMTP Message ID', selected.messageId || 'N/A'],
                ['Created', new Date(selected.createdAt).toLocaleString()],
                ['Sent At', selected.sentAt ? new Date(selected.sentAt).toLocaleString() : 'N/A'],
                ['Error', selected.errorMessage || 'None'],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-3">
                  <span className="text-[#A5B3CC] w-24 flex-shrink-0">{label}:</span>
                  <span className="text-[#F1F5FF] break-all">{value}</span>
                </div>
              ))}
            </div>
            <Button className="mt-5 w-full" variant="secondary" onClick={() => setSelected(null)}>Close</Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        title="Clear Email History"
        message="This will permanently delete all email history records from your local storage. This action cannot be undone."
        confirmLabel="Clear All"
        onConfirm={handleClear}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
