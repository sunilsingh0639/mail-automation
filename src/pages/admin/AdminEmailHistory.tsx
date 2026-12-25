import React, { useState, useEffect, useCallback } from 'react';
import { Search, RefreshCw, Download } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { Card } from '../../components/common/Card';
import { StatusBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import toast from 'react-hot-toast';

interface HistoryRow {
  id: number;
  userName: string;
  userEmail: string;
  senderEmail: string;
  recipientEmail: string;
  subject: string;
  resumeFileName: string;
  submissionStatus: string;
  createdDate: string;
  sentDate: string | null;
  messageId: string | null;
  errorMessage: string | null;
}

export default function AdminEmailHistory() {
  const [rows, setRows] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const load = useCallback(async (p = page) => {
    setLoading(true);
    try {
      const res = await adminService.getAllEmailHistory({ page: p, pageSize: 15, search: search || undefined, status: status || undefined });
      setRows(res.data as HistoryRow[]);
      setTotalPages(res.totalPages);
      setTotal(res.total);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load history.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => { void load(); }, [load]);

  const handleExport = async () => {
    try {
      const blob = await adminService.exportEmailHistory({ status: status || undefined });
      const url = URL.createObjectURL(blob as Blob);
      const a = document.createElement('a'); a.href = url; a.download = 'admin-email-history.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('Export failed.'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#F1F5FF]">All Email History</h2>
          <p className="text-sm text-[#A5B3CC]">{total} total records</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={handleExport}>Export CSV</Button>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => load()}>Refresh</Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A5B3CC]" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search recipient, subject, user..."
              className="w-full bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl pl-9 pr-4 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-[#2878ED]" />
          </div>
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
            className="bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-[#2878ED]">
            <option value="">All Status</option>
            <option value="sent">Sent</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
            <option value="unknown">Unknown</option>
          </select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgba(148,163,184,0.1)]">
                {['User', 'Sender', 'Recipient', 'Subject', 'Resume', 'Status', 'Date', 'Error'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#A5B3CC] uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-[#A5B3CC]">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-[#2878ED] border-t-transparent rounded-full animate-spin" />
                    Loading...
                  </div>
                </td></tr>
              )}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-[#A5B3CC]">No email history found.</td></tr>
              )}
              {!loading && rows.map(r => (
                <tr key={r.id} className="border-b border-[rgba(148,163,184,0.06)] hover:bg-[#0B1529]/40 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-xs font-medium text-[#F1F5FF]">{r.userName}</p>
                    <p className="text-xs text-[#A5B3CC]">{r.userEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#A5B3CC] whitespace-nowrap">{r.senderEmail}</td>
                  <td className="px-4 py-3 text-xs text-[#F1F5FF] whitespace-nowrap">{r.recipientEmail}</td>
                  <td className="px-4 py-3 text-xs text-[#A5B3CC] max-w-[150px] truncate">{r.subject}</td>
                  <td className="px-4 py-3 text-xs text-[#A5B3CC]">{r.resumeFileName || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.submissionStatus.toLowerCase()} /></td>
                  <td className="px-4 py-3 text-xs text-[#A5B3CC] whitespace-nowrap">{new Date(r.createdDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-xs text-[#EF4444] max-w-[120px] truncate">{r.errorMessage || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex flex-col gap-3 px-4 py-3 border-t border-[rgba(148,163,184,0.1)] sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#A5B3CC]">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
              <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
