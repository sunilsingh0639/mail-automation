import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Send, ExternalLink, Briefcase } from 'lucide-react';
import { jobAutomationService } from '../../services/job-automation.service';
import type { DiscoveredJob } from '../../types/job-automation';
import toast from 'react-hot-toast';

const STATUS_FILTERS = ['All', 'Pending', 'Approved', 'Rejected', 'Applied'];

export default function DiscoveredJobsPage() {
  const [jobs, setJobs] = useState<DiscoveredJob[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState<number | null>(null);

  const load = async (p = 1, f = filter) => {
    setLoading(true);
    try {
      const res = await jobAutomationService.getDiscoveredJobs(p, 20, f === 'All' ? undefined : f);
      setJobs(res.items); setTotal(res.total); setPage(p);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(1, filter); }, [filter]);

  const updateStatus = async (id: number, status: string) => {
    try {
      await jobAutomationService.updateDiscoveredJobStatus(id, status);
      setJobs(j => j.map(x => x.id === id ? { ...x, status } : x));
    } catch { toast.error('Update failed'); }
  };

  const sendApplication = async (job: DiscoveredJob) => {
    if (!job.contactEmail) return toast.error('No contact email for this job');
    setSending(job.id);
    try {
      await jobAutomationService.sendApplication({ discoveredJobId: job.id });
      toast.success(`Application sent to ${job.contactEmail}`);
      setJobs(j => j.map(x => x.id === job.id ? { ...x, status: 'Applied' } : x));
    } catch (e: any) { toast.error(e.message || 'Send failed'); }
    finally { setSending(null); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#F1F5FF]">Discovered Jobs</h1>
          <p className="text-sm text-[#8899BB] mt-0.5">{total} jobs matched from your hiring posts</p>
        </div>
      </div>

      {/* Filters */}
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
      ) : jobs.length === 0 ? (
        <div className="text-center py-16 text-[#8899BB]">
          <Briefcase size={32} className="mx-auto mb-3 opacity-40" />
          <p>No discovered jobs yet. Add hiring posts and run matching.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map(job => (
            <div key={job.id} className="bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {job.companyLogo && (
                      <img
                        src={job.companyLogo}
                        alt=""
                        loading="lazy"
                        className="h-8 w-8 rounded-md bg-white/5 object-contain"
                        onError={e => { e.currentTarget.hidden = true; }}
                      />
                    )}
                    <h3 className="break-words text-sm font-semibold text-[#F1F5FF]">{job.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      job.matchScore >= 70 ? 'bg-green-500/20 text-green-400' :
                      job.matchScore >= 40 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-[#13223D] text-[#8899BB]'
                    }`}>{job.matchScore}% match</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      job.status === 'Applied' ? 'bg-green-500/20 text-green-400' :
                      job.status === 'Approved' ? 'bg-blue-500/20 text-blue-400' :
                      job.status === 'Rejected' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>{job.status}</span>
                  </div>
                  <p className="text-xs text-[#A5B3CC]">{job.companyName}{job.location ? ` · ${job.location}` : ''}</p>
                  {(job.publisher || job.isRemote === true || job.publishedDate) && (
                    <p className="text-xs text-[#8899BB] mt-1">
                      {[job.publisher, job.isRemote === true ? 'Remote' : null,
                        job.publishedDate ? new Date(job.publishedDate).toLocaleDateString() : null]
                        .filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {job.contactEmail && <p className="break-all text-xs text-[#8899BB] mt-0.5">{job.contactEmail}</p>}
                  {job.matchReasons.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {job.matchReasons.map((r, i) => (
                        <span key={i} className="text-xs px-1.5 py-0.5 bg-violet-500/10 text-violet-400 rounded">{r}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1 sm:flex-shrink-0">
                  {job.sourceUrl && (
                    <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer"
                      aria-label={`Apply on the employer or publisher site for ${job.title}`}
                      className="flex min-h-11 items-center justify-center gap-1 px-2.5 rounded-lg text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D] transition-colors text-xs">
                      <ExternalLink size={13} /> Apply on site
                    </a>
                  )}
                  {job.status === 'Pending' && (
                    <>
                      <button aria-label={`Approve ${job.title}`} onClick={() => updateStatus(job.id, 'Approved')}
                        className="flex h-11 w-11 items-center justify-center rounded-lg text-green-400 hover:bg-green-500/10 transition-colors"
                        title="Approve">
                        <CheckCircle size={14} />
                      </button>
                      <button aria-label={`Reject ${job.title}`} onClick={() => updateStatus(job.id, 'Rejected')}
                        className="flex h-11 w-11 items-center justify-center rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Reject">
                        <XCircle size={14} />
                      </button>
                    </>
                  )}
                  {job.status === 'Approved' && job.contactEmail && (
                    <button onClick={() => sendApplication(job)} disabled={sending === job.id}
                      className="flex min-h-11 items-center gap-1 px-2.5 py-1.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-colors">
                      <Send size={11} />{sending === job.id ? '...' : 'Apply'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {total > 20 && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-[#8899BB]">Page {page} of {Math.ceil(total / 20)}</span>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => load(page - 1, filter)}
              className="min-h-11 min-w-11 px-3 py-1 text-xs bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] text-[#A5B3CC] rounded-lg disabled:opacity-40">Prev</button>
            <button disabled={page * 20 >= total} onClick={() => load(page + 1, filter)}
              className="min-h-11 min-w-11 px-3 py-1 text-xs bg-[#0F1E35] border border-[rgba(148,163,184,0.1)] text-[#A5B3CC] rounded-lg disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
