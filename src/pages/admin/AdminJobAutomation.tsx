import React, { useEffect, useState } from 'react';
import { Zap, Users, Send, Briefcase, FileSearch } from 'lucide-react';
import { jobAutomationService } from '../../services/job-automation.service';
import type { AdminAutomationUserSummary } from '../../types/job-automation';
import toast from 'react-hot-toast';

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) {
  return (
    <div className="min-w-0 bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-3 flex items-center gap-3 sm:p-4 sm:gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={18} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-[#F1F5FF]">{value}</p>
        <p className="text-xs text-[#8899BB]">{label}</p>
      </div>
    </div>
  );
}

export default function AdminJobAutomationPage() {
  const [stats, setStats] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<AdminAutomationUserSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      jobAutomationService.admin.getStats(),
      jobAutomationService.admin.getUserSummaries(1)
    ]).then(([s, u]) => {
      setStats(s);
      setUsers(u.items);
      setTotal(u.total);
    }).catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const loadPage = async (p: number) => {
    try {
      const res = await jobAutomationService.admin.getUserSummaries(p);
      setUsers(res.items); setPage(p);
    } catch { toast.error('Failed to load'); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#F1F5FF]">Job Automation Management</h1>
        <p className="text-sm text-[#8899BB] mt-0.5">Monitor all users' automation activity.</p>
      </div>

      <div className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Users with Automation" value={stats.totalUsersWithAutomation ?? 0} icon={Users} color="bg-violet-600" />
        <StatCard label="Total Hiring Posts" value={stats.totalHiringPosts ?? 0} icon={FileSearch} color="bg-blue-600" />
        <StatCard label="Discovered Jobs" value={stats.totalDiscoveredJobs ?? 0} icon={Briefcase} color="bg-cyan-600" />
        <StatCard label="Applications Sent" value={stats.sentApplications ?? 0} icon={Send} color="bg-green-600" />
      </div>

      <div className="bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[rgba(148,163,184,0.08)]">
          <h3 className="text-sm font-semibold text-[#F1F5FF]">User Automation Summary</h3>
        </div>
        <div className="max-w-full overflow-x-auto overscroll-x-contain">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[rgba(148,163,184,0.08)]">
              {['User', 'Status', 'Hiring Posts', 'Discovered', 'Applications', 'Sent', 'Last Activity'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-[#8899BB]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.userId} className="border-b border-[rgba(148,163,184,0.06)] hover:bg-[#13223D]/40 transition-colors">
                <td className="px-4 py-3">
                  <p className="text-sm text-[#F1F5FF] font-medium">{u.userFullName}</p>
                  <p className="break-all text-xs text-[#8899BB]">{u.userEmail}</p>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 w-fit ${
                    u.automationEnabled ? 'bg-green-500/20 text-green-400' : 'bg-[#13223D] text-[#8899BB]'
                  }`}>
                    <Zap size={10} />{u.automationEnabled ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#A5B3CC]">{u.totalHiringPosts}</td>
                <td className="px-4 py-3 text-[#A5B3CC]">{u.totalDiscoveredJobs}</td>
                <td className="px-4 py-3 text-[#A5B3CC]">{u.totalApplications}</td>
                <td className="px-4 py-3 text-[#A5B3CC]">{u.sentApplications}</td>
                <td className="px-4 py-3 text-[#8899BB]">
                  {u.lastActivityDate ? new Date(u.lastActivityDate).toLocaleDateString() : '—'}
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
              <button disabled={page === 1} onClick={() => loadPage(page - 1)}
                className="min-h-11 min-w-11 px-3 py-1 text-xs bg-[#0A1628] border border-[rgba(148,163,184,0.15)] text-[#A5B3CC] rounded-lg disabled:opacity-40">Prev</button>
              <button disabled={page * 20 >= total} onClick={() => loadPage(page + 1)}
                className="min-h-11 min-w-11 px-3 py-1 text-xs bg-[#0A1628] border border-[rgba(148,163,184,0.15)] text-[#A5B3CC] rounded-lg disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
