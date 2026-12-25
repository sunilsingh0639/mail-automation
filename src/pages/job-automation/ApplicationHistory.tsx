import React, { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { jobAutomationService } from '../../services/job-automation.service';
import type { JobApplication } from '../../types/job-automation';
import toast from 'react-hot-toast';

const STATUS_FILTERS = ['All', 'Sent', 'Failed', 'Pending', 'Cancelled'];

export default function ApplicationHistoryPage() {
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const load = async (p = 1, f = filter) => {
    setLoading(true);
    try {
      const res = await jobAutomationService.getApplications(p, 20, f === 'All' ? undefined : f);
      setApps(res.items); setTotal(res.total); setPage(p);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(1, filter); }, [filter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#F1F5FF]">Application History</h1>
        <p className="text-sm text-[#8899BB] mt-0.5">{total} total applications</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {STATUS_FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              filter === f
                ? 'bg-violet-600/20 border-violet-500/30 text-violet-300'
                : 'bg-[#0F1E35] border-[rgba(148,163,184,0.1)] text-[#8899BB] hover:text-[#F1F5FF]'
            }`}>{f}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="w-7 h-7 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : apps.length === 0 ? (
        <div className="text-center py-16 text-[#8899BB]">
          <History size={32} className="mx-auto mb-3 opacity-40" />
          <p>No applications yet.</p>
        </div>
      ) : (
        <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[rgba(148,163,184,0.1)] bg-[#0F1E35]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgba(148,163,184,0.08)]">
                {['Job Title', 'Company', 'Sent To', 'Status', 'Trigger', 'Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-[#8899BB]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {apps.map(a => (
                <tr key={a.id} className="border-b border-[rgba(148,163,184,0.06)] hover:bg-[#13223D]/40 transition-colors">
                  <td className="px-4 py-3 text-[#F1F5FF] font-medium">{a.jobTitle}</td>
                  <td className="px-4 py-3 text-[#A5B3CC]">{a.companyName}</td>
                  <td className="px-4 py-3 text-[#8899BB]">{a.recipientEmail}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      a.status === 'Sent' ? 'bg-green-500/20 text-green-400' :
                      a.status === 'Failed' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>{a.status}</span>
                  </td>
                  <td className="px-4 py-3 text-[#8899BB]">{a.triggerType}</td>
                  <td className="px-4 py-3 text-[#8899BB]">{new Date(a.createdDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {total > 20 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-[rgba(148,163,184,0.08)]">
              <span className="text-xs text-[#8899BB]">Page {page} of {Math.ceil(total / 20)}</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => load(page - 1, filter)}
                  className="px-3 py-1 text-xs bg-[#0A1628] border border-[rgba(148,163,184,0.15)] text-[#A5B3CC] rounded-lg disabled:opacity-40">Prev</button>
                <button disabled={page * 20 >= total} onClick={() => load(page + 1, filter)}
                  className="px-3 py-1 text-xs bg-[#0A1628] border border-[rgba(148,163,184,0.15)] text-[#A5B3CC] rounded-lg disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
