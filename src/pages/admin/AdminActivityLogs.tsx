import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import toast from 'react-hot-toast';

interface LogRow {
  id: number;
  userName: string;
  userEmail: string;
  action: string;
  details: string | null;
  ipAddress: string | null;
  createdDate: string;
}

export default function AdminActivityLogs() {
  const [rows, setRows] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const load = useCallback(async (p = page) => {
    setLoading(true);
    try {
      const res = await adminService.getActivityLogs(p);
      setRows(res.data as LogRow[]);
      setTotalPages(res.totalPages);
      setTotal(res.total);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load logs.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { void load(); }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F1F5FF]">Activity Logs</h2>
          <p className="text-sm text-[#A5B3CC]">{total} total entries</p>
        </div>
        <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => load()}>Refresh</Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgba(148,163,184,0.1)]">
                {['User', 'Action', 'Details', 'IP Address', 'Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#A5B3CC] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[#A5B3CC]">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-[#2878ED] border-t-transparent rounded-full animate-spin" />
                    Loading...
                  </div>
                </td></tr>
              )}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[#A5B3CC]">No activity logs found.</td></tr>
              )}
              {!loading && rows.map(r => (
                <tr key={r.id} className="border-b border-[rgba(148,163,184,0.06)] hover:bg-[#0B1529]/40 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-xs font-medium text-[#F1F5FF]">{r.userName}</p>
                    <p className="text-xs text-[#A5B3CC]">{r.userEmail}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-[#2878ED]/10 text-[#2878ED]">{r.action}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#A5B3CC] max-w-[200px] truncate">{r.details || '—'}</td>
                  <td className="px-4 py-3 text-xs text-[#A5B3CC]">{r.ipAddress || '—'}</td>
                  <td className="px-4 py-3 text-xs text-[#A5B3CC] whitespace-nowrap">{new Date(r.createdDate).toLocaleString()}</td>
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
