import React, { useEffect, useState } from 'react';
import { Send, Clock } from 'lucide-react';
import { jobAutomationService } from '../../services/job-automation.service';
import type { DiscoveredJob } from '../../types/job-automation';
import toast from 'react-hot-toast';

export default function PendingApplicationsPage() {
  const [jobs, setJobs] = useState<DiscoveredJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await jobAutomationService.getDiscoveredJobs(1, 50, 'Approved');
      setJobs(res.items);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const send = async (job: DiscoveredJob) => {
    if (!job.contactEmail) return toast.error('No contact email');
    setSending(job.id);
    try {
      await jobAutomationService.sendApplication({ discoveredJobId: job.id });
      toast.success(`Application sent to ${job.contactEmail}`);
      setJobs(j => j.filter(x => x.id !== job.id));
    } catch (e: any) { toast.error(e.message || 'Send failed'); }
    finally { setSending(null); }
  };

  const sendAll = async () => {
    const eligible = jobs.filter(j => j.contactEmail);
    if (eligible.length === 0) return toast.error('No jobs with contact email');
    for (const job of eligible) {
      setSending(job.id);
      try {
        await jobAutomationService.sendApplication({ discoveredJobId: job.id });
        setJobs(j => j.filter(x => x.id !== job.id));
        await new Promise(r => setTimeout(r, 1000));
      } catch (e: any) { toast.error(`${job.companyName}: ${e.message}`); }
    }
    setSending(null);
    toast.success('Batch send complete');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#F1F5FF]">Pending Applications</h1>
          <p className="text-sm text-[#8899BB] mt-0.5">{jobs.length} approved jobs awaiting application</p>
        </div>
        {jobs.length > 0 && (
          <button onClick={sendAll} disabled={sending !== null}
            className="flex min-h-11 w-full items-center justify-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors sm:w-auto">
            <Send size={14} /> Send All
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="w-7 h-7 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-16 text-[#8899BB]">
          <Clock size={32} className="mx-auto mb-3 opacity-40" />
          <p>No pending applications. Approve discovered jobs to queue them here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map(job => (
            <div key={job.id} className="bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex-1 min-w-0">
                <p className="break-words text-sm font-semibold text-[#F1F5FF]">{job.title}</p>
                <p className="text-xs text-[#A5B3CC]">{job.companyName}{job.location ? ` · ${job.location}` : ''}</p>
                <p className="break-all text-xs text-[#8899BB] mt-0.5">{job.contactEmail || <span className="text-red-400">No contact email</span>}</p>
              </div>
              <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start">
                <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300">{job.matchScore}% match</span>
                <button onClick={() => send(job)} disabled={sending === job.id || !job.contactEmail}
                  className="flex items-center gap-1 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-colors">
                  <Send size={11} />{sending === job.id ? '...' : 'Send'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
