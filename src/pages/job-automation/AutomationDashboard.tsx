import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, FileSearch, Briefcase, Clock, Send, AlertCircle, Play, Settings } from 'lucide-react';
import { jobAutomationService } from '../../services/job-automation.service';
import type { AutomationDashboard } from '../../types/job-automation';
import toast from 'react-hot-toast';

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) {
  return (
    <div className="min-w-0 bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-4 flex items-center gap-3 sm:gap-4">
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

export default function AutomationDashboardPage() {
  const [data, setData] = useState<AutomationDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    jobAutomationService.getDashboard()
      .then(setData)
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const handleRunMatching = async () => {
    setRunning(true);
    try {
      await jobAutomationService.discoverJobs();
      const result = await jobAutomationService.runNow();
      toast.success(`Automation run complete: ${result.newDiscoveries} new jobs discovered`);
      const updated = await jobAutomationService.getDashboard();
      setData(updated);
    } catch (e: any) {
      toast.error(e.message || 'Matching failed');
    } finally {
      setRunning(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!data?.setupCompleted) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-violet-600/20 flex items-center justify-center">
        <Zap size={32} className="text-violet-400" />
      </div>
      <h2 className="text-xl font-bold text-[#F1F5FF]">Smart Job Automation</h2>
      <p className="text-[#8899BB] max-w-md">
        Set up your job preferences and automation settings to start discovering and applying to jobs automatically.
      </p>
      <button
        onClick={() => navigate('/job-automation/preferences')}
        className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium transition-colors"
      >
        Get Started
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#F1F5FF]">Automation Dashboard</h1>
          <p className="text-sm text-[#8899BB] mt-0.5">
            {data.isEnabled ? (
              <span className="text-green-400 flex items-center gap-1"><Zap size={12} /> Automation active</span>
            ) : (
              <span className="text-yellow-400">Automation paused — enable in Settings</span>
            )}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            onClick={handleRunMatching}
            disabled={running}
            className="flex min-h-11 w-full items-center justify-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors sm:w-auto"
          >
            <Play size={14} />
            {running ? 'Running...' : 'Run Matching'}
          </button>
          <button
            onClick={() => navigate('/job-automation/settings')}
            aria-label="Automation settings"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] text-[#8899BB] hover:text-[#F1F5FF] transition-colors sm:h-11 sm:w-11"
          >
            <Settings size={16} />
            <span className="text-sm sm:hidden">Settings</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Hiring Posts" value={data.totalHiringPosts} icon={FileSearch} color="bg-blue-600" />
        <StatCard label="Discovered Jobs" value={data.totalDiscoveredJobs} icon={Briefcase} color="bg-violet-600" />
        <StatCard label="Pending Approvals" value={data.pendingApprovals} icon={Clock} color="bg-yellow-600" />
        <StatCard label="Sent Today" value={data.todayApplications} icon={Send} color="bg-green-600" />
      </div>

      {/* Recent sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Hiring Posts */}
        <div className="bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#F1F5FF]">Recent Hiring Posts</h3>
            <button onClick={() => navigate('/job-automation/hiring-posts')} className="text-xs text-violet-400 hover:text-violet-300">View all</button>
          </div>
          {data.recentHiringPosts.length === 0 ? (
            <p className="text-sm text-[#8899BB] py-4 text-center">No hiring posts yet</p>
          ) : (
            <div className="space-y-2">
              {data.recentHiringPosts.map(p => (
                <div key={p.id} className="flex min-w-0 items-center justify-between gap-2 py-2 border-b border-[rgba(148,163,184,0.06)] last:border-0">
                <div className="min-w-0">
                  <p className="break-words text-sm text-[#F1F5FF] font-medium">{p.title}</p>
                    <p className="text-xs text-[#8899BB]">{p.companyName}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    p.status === 'Applied' ? 'bg-green-500/20 text-green-400' :
                    p.status === 'Reviewed' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-[#13223D] text-[#8899BB]'
                  }`}>{p.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Discovered Jobs */}
        <div className="bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#F1F5FF]">Discovered Jobs</h3>
            <button onClick={() => navigate('/job-automation/discovered-jobs')} className="text-xs text-violet-400 hover:text-violet-300">View all</button>
          </div>
          {data.recentDiscoveredJobs.length === 0 ? (
            <p className="text-sm text-[#8899BB] py-4 text-center">No discovered jobs yet — run matching</p>
          ) : (
            <div className="space-y-2">
              {data.recentDiscoveredJobs.map(j => (
                <div key={j.id} className="flex min-w-0 items-center justify-between gap-2 py-2 border-b border-[rgba(148,163,184,0.06)] last:border-0">
                  <div className="min-w-0">
                    <p className="break-words text-sm text-[#F1F5FF] font-medium">{j.title}</p>
                    <p className="text-xs text-[#8899BB]">{j.companyName}</p>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300">
                    {j.matchScore}% match
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Applications */}
      {data.recentApplications.length > 0 && (
        <div className="bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#F1F5FF]">Recent Applications</h3>
            <button onClick={() => navigate('/job-automation/application-history')} className="text-xs text-violet-400 hover:text-violet-300">View all</button>
          </div>
          <div className="space-y-2">
            {data.recentApplications.map(a => (
              <div key={a.id} className="flex min-w-0 items-center justify-between gap-2 py-2 border-b border-[rgba(148,163,184,0.06)] last:border-0">
                <div className="min-w-0">
                  <p className="text-sm text-[#F1F5FF] font-medium">{a.jobTitle}</p>
                  <p className="break-all text-xs text-[#8899BB]">{a.companyName} · {a.recipientEmail}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  a.status === 'Sent' ? 'bg-green-500/20 text-green-400' :
                  a.status === 'Failed' ? 'bg-red-500/20 text-red-400' :
                  'bg-yellow-500/20 text-yellow-400'
                }`}>{a.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
