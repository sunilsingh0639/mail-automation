import React, { useEffect, useState } from 'react';
import { ScrollText } from 'lucide-react';
import { jobAutomationService } from '../../services/job-automation.service';
import type { AutomationLog } from '../../types/job-automation';
import toast from 'react-hot-toast';

const LEVEL_COLORS: Record<string, string> = {
  Info: 'bg-blue-500/20 text-blue-400',
  Warning: 'bg-yellow-500/20 text-yellow-400',
  Error: 'bg-red-500/20 text-red-400',
};

export default function AutomationLogsPage() {
  const [logs, setLogs] = useState<AutomationLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const res = await jobAutomationService.getLogs(p, 50);
      setLogs(res.items); setTotal(res.total); setPage(p);
    } catch { toast.error('Failed to load logs'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#F1F5FF]">Automation Logs</h1>
        <p className="text-sm text-[#8899BB] mt-0.5">{total} log entries</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-7 h-7 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-16 text-[#8899BB]">
          <ScrollText size={32} className="mx-auto mb-3 opacity-40" />
          <p>No automation logs yet.</p>
        </div>
      ) : (
        <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[rgba(148,163,184,0.1)] bg-[#0F1E35]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgba(148,163,184,0.08)]">
                {['Level', 'Event', 'Message', 'Job / Company', 'Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-[#8899BB]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className="border-b border-[rgba(148,163,184,0.06)] hover:bg-[#13223D]/40 transition-colors">
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${LEVEL_COLORS[log.level] ?? 'bg-[#13223D] text-[#8899BB]'}`}>
                      {log.level}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#A5B3CC]">{log.event}</td>
                  <td className="px-4 py-3 text-[#F1F5FF] max-w-xs">
                    <p className="truncate">{log.message}</p>
                    {log.details && <p className="text-xs text-[#8899BB] truncate mt-0.5">{log.details}</p>}
                  </td>
                  <td className="px-4 py-3 text-[#8899BB]">
                    {log.jobTitle ? `${log.jobTitle}${log.companyName ? ` @ ${log.companyName}` : ''}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-[#8899BB] whitespace-nowrap">
                    {new Date(log.createdDate).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {total > 50 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-[rgba(148,163,184,0.08)]">
              <span className="text-xs text-[#8899BB]">Page {page} of {Math.ceil(total / 50)}</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => load(page - 1)}
                  className="px-3 py-1 text-xs bg-[#0A1628] border border-[rgba(148,163,184,0.15)] text-[#A5B3CC] rounded-lg disabled:opacity-40">Prev</button>
                <button disabled={page * 50 >= total} onClick={() => load(page + 1)}
                  className="px-3 py-1 text-xs bg-[#0A1628] border border-[rgba(148,163,184,0.15)] text-[#A5B3CC] rounded-lg disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
