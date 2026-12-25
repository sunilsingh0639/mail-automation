import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Send, CheckCircle, Clock, XCircle, Users, Plus, FileText, Mail, Image } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { dashboardService } from '../../services/dashboard.service';
import { resumeService } from '../../services/resume.service';
import { mailTemplateService } from '../../services/mail-template.service';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/Badge';
import { SkeletonCard } from '../../components/common/Skeleton';
import type { EmailHistory, Resume, MailTemplate } from '../../types';

interface Stats {
  total: number;
  sent: number;
  failed: number;
  pending: number;
  unique: number;
}

function StatCard({ label, value, icon, color, loading }: { label: string; value: number; icon: React.ReactNode; color: string; loading: boolean }) {
  if (loading) return <SkeletonCard />;
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#A5B3CC] mb-1">{label}</p>
          <motion.p
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-[#F1F5FF]"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            {value.toLocaleString()}
          </motion.p>
        </div>
        <div className={`p-2.5 rounded-xl ${color}`}>{icon}</div>
      </div>
    </Card>
  );
}

function buildChartData(history: EmailHistory[]) {
  const days: Record<string, { date: string; sent: number; failed: number }> = {};
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    days[key] = { date: key, sent: 0, failed: 0 };
  }
  history.forEach(h => {
    const key = new Date(h.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (days[key]) {
      if (h.status === 'sent') days[key].sent++;
      else if (h.status === 'failed') days[key].failed++;
    }
  });
  return Object.values(days);
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { smtpStatus, openSmtpWizard } = useAuth();
  const [stats, setStats] = useState<Stats>({ total: 0, sent: 0, failed: 0, pending: 0, unique: 0 });
  const [recent, setRecent] = useState<EmailHistory[]>([]);
  const [resume, setResume] = useState<Resume | null>(null);
  const [template, setTemplate] = useState<MailTemplate | null>(null);
  const [chartData, setChartData] = useState<ReturnType<typeof buildChartData>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [summary, recentResponse, statistics, resumes, templates] = await Promise.all([
        dashboardService.summary(),
        dashboardService.recentActivity(),
        dashboardService.statistics(),
        resumeService.list(),
        mailTemplateService.list(),
      ]);
      const s = summary.data;
      setStats({
        total: s.totalEmailsSent,
        sent: s.successfulEmailSubmissions,
        failed: s.failedEmails,
        pending: s.pendingEmails,
        unique: s.uniqueRecipients,
      });
      setRecent((recentResponse.data || []).map((h: any) => ({
        id: h.id, batchId: h.batchId, recipientEmail: h.recipientEmail, subject: h.subject, body: h.body,
        resumeFileName: h.resumeFileName || '', resumeVersion: h.resumeVersion, status: h.submissionStatus.toLowerCase(),
        messageId: h.messageId, createdAt: new Date(h.createdDate), sentAt: h.sentDate ? new Date(h.sentDate) : undefined,
      })));
      setChartData((statistics.data.daily || []).map((d: any) => ({ date: d.date, sent: d.sent, failed: d.failed })));
      const r = resumes.data?.find((item: any) => item.isDefault) || resumes.data?.[0];
      setResume(r ? { id: r.id, fileName: r.originalFileName, fileType: r.contentType, fileSize: r.fileSize, fileBlob: new Blob(), version: r.version, isActive: r.isActive, uploadedAt: new Date(r.uploadedAt), updatedAt: new Date(r.updatedDate) } : null);
      const t = templates.data?.find((item: any) => item.isDefault) || templates.data?.[0];
      setTemplate(t ? { id: t.id, subject: t.emailSubject, bodyHtml: t.emailBodyHtml, bodyText: t.emailBodyPlainText, version: 1, createdAt: new Date(t.createdDate), updatedAt: new Date(t.updatedDate) } : null);
      setLoading(false);
    }
    load();
  }, []);

  const pieData = [
    { name: 'Sent', value: stats.sent, color: '#22C55E' },
    { name: 'Failed', value: stats.failed, color: '#EF4444' },
    { name: 'Pending', value: stats.pending, color: '#F59E0B' },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      {smtpStatus && !smtpStatus.isConfigured && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#F59E0B]/20 bg-[#F59E0B]/10 p-4 text-sm text-[#F59E0B] sm:flex-row sm:items-center sm:justify-between">
          <span>Your Gmail account is not connected. Configure SMTP to start sending emails.</span>
          <Button size="sm" onClick={openSmtpWizard}>Configure SMTP Now</Button>
        </div>
      )}
      {/* Stats */}
      <div className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Total Sent" value={stats.total} icon={<Send size={18} className="text-[#2878ED]" />} color="bg-[#2878ED]/10" loading={loading} />
        <StatCard label="Successful" value={stats.sent} icon={<CheckCircle size={18} className="text-[#22C55E]" />} color="bg-[#22C55E]/10" loading={loading} />
        <StatCard label="Pending" value={stats.pending} icon={<Clock size={18} className="text-[#F59E0B]" />} color="bg-[#F59E0B]/10" loading={loading} />
        <StatCard label="Failed" value={stats.failed} icon={<XCircle size={18} className="text-[#EF4444]" />} color="bg-[#EF4444]/10" loading={loading} />
        <StatCard label="Unique Recipients" value={stats.unique} icon={<Users size={18} className="text-[#10B9D4]" />} color="bg-[#10B9D4]/10" loading={loading} />
        <Card className="p-5">
          <p className="text-sm text-[#A5B3CC] mb-1">SMTP Sender</p>
          <div className="flex items-center gap-2 mt-2">
            <div className={`w-2.5 h-2.5 rounded-full ${smtpStatus?.isConfigured ? 'bg-[#22C55E] shadow-[0_0_8px_#22C55E]' : 'bg-[#EF4444]'}`} />
            <span className="text-sm font-medium text-[#F1F5FF]">{smtpStatus?.isConfigured ? 'Configured' : 'Not configured'}</span>
          </div>
          {smtpStatus?.isConfigured && <p className="text-xs text-[#A5B3CC] mt-1 truncate">{smtpStatus.senderEmail}</p>}
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="min-w-0 lg:col-span-2 p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-4">Email Activity (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="sentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2878ED" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2878ED" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="failGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="date" tick={{ fill: '#A5B3CC', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#A5B3CC', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#13223D', border: '1px solid rgba(148,163,184,0.18)', borderRadius: 12, color: '#F1F5FF' }} />
              <Area type="monotone" dataKey="sent" stroke="#2878ED" fill="url(#sentGrad)" strokeWidth={2} name="Sent" />
              <Area type="monotone" dataKey="failed" stroke="#EF4444" fill="url(#failGrad)" strokeWidth={2} name="Failed" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="min-w-0 p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-4">Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#13223D', border: '1px solid rgba(148,163,184,0.18)', borderRadius: 12, color: '#F1F5FF' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-[#A5B3CC] text-sm">No data yet</div>
          )}
          <div className="flex flex-wrap gap-3 mt-2">
            {pieData.map(d => (
              <div key={d.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                <span className="text-xs text-[#A5B3CC]">{d.name}: {d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Actions + Active Resources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <Button className="w-full" icon={<Plus size={16} />} onClick={() => navigate('/send')}>Send New Email</Button>
            <Button variant="secondary" className="w-full" icon={<FileText size={16} />} onClick={() => navigate('/resume')}>Update Resume</Button>
            <Button variant="secondary" className="w-full" icon={<Mail size={16} />} onClick={() => navigate('/template')}>Edit Template</Button>
            <Button variant="secondary" className="w-full" icon={<Image size={16} />} onClick={() => navigate('/send')}>Upload Image</Button>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-3">Active Resume</h3>
          {resume ? (
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-3 bg-[#0B1529] rounded-xl">
                <div className="p-2 bg-[#2878ED]/10 rounded-lg"><FileText size={16} className="text-[#2878ED]" /></div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F1F5FF] truncate">{resume.fileName}</p>
                  <p className="text-xs text-[#A5B3CC]">{(resume.fileSize / 1024).toFixed(1)} KB · v{resume.version}</p>
                </div>
              </div>
              <p className="text-xs text-[#A5B3CC]">Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}</p>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-[#A5B3CC] mb-3">No resume uploaded</p>
              <Button size="sm" onClick={() => navigate('/resume')}>Upload Resume</Button>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-3">Active Template</h3>
          {template ? (
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#F1F5FF] line-clamp-2">{template.subject}</p>
              <p className="text-xs text-[#A5B3CC] line-clamp-3" dangerouslySetInnerHTML={{ __html: template.bodyHtml.replace(/<[^>]+>/g, ' ').slice(0, 120) + '...' }} />
              <p className="text-xs text-[#A5B3CC]">Updated {new Date(template.updatedAt).toLocaleDateString()}</p>
            </div>
          ) : (
            <div className="text-center py-4">
              <Button size="sm" onClick={() => navigate('/template')}>Create Template</Button>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-[#F1F5FF]">Recent Email Activity</h3>
          <Button variant="ghost" size="sm" onClick={() => navigate('/history')}>View All</Button>
        </div>
        {recent.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(148,163,184,0.1)]">
                  {['Recipient', 'Subject', 'Date', 'Status', ''].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-xs font-medium text-[#A5B3CC]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map(item => (
                  <tr key={item.id} className="border-b border-[rgba(148,163,184,0.05)] hover:bg-[#0B1529]/50 transition-colors">
                    <td className="py-2.5 px-3 text-[#F1F5FF] max-w-[160px] truncate">{item.recipientEmail}</td>
                    <td className="py-2.5 px-3 text-[#A5B3CC] max-w-[200px] truncate">{item.subject}</td>
                    <td className="py-2.5 px-3 text-[#A5B3CC] whitespace-nowrap">{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td className="py-2.5 px-3"><StatusBadge status={item.status} /></td>
                    <td className="py-2.5 px-3">
                      <Button variant="ghost" size="sm" onClick={() => navigate('/history')}>View</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-[#A5B3CC] text-sm">No email activity yet. Start by sending your first email.</div>
        )}
      </Card>
    </div>
  );
}
