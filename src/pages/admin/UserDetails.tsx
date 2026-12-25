import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, FileText, History, Wifi, Activity, Download } from 'lucide-react';
import { adminService, type AdminUserDetail } from '../../services/admin.service';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/Badge';
import { AnimatePresence } from 'framer-motion';
import { EditUserModal } from '../../components/admin/EditUserModal';
import { ResetPasswordModal } from '../../components/admin/ResetPasswordModal';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'template', label: 'Mail Template', icon: Mail },
  { id: 'resumes', label: 'Resumes', icon: FileText },
  { id: 'history', label: 'Email History', icon: History },
  { id: 'smtp', label: 'SMTP Config', icon: Wifi },
  { id: 'logs', label: 'Activity Logs', icon: Activity },
];

export default function UserDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const userId = Number(id);
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [editOpen, setEditOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [tabData, setTabData] = useState<Record<string, unknown>>({}); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [tabLoading, setTabLoading] = useState(false);

  const loadUser = useCallback(async () => {
    try {
      const res = await adminService.getUser(userId);
      setUser(res.data);
    } catch { toast.error('Failed to load user.'); }
    finally { setLoading(false); }
  }, [userId]);

  useEffect(() => { void loadUser(); }, [loadUser]);

  const loadTab = useCallback(async (tab: string) => {
    if (tabData[tab]) return;
    setTabLoading(true);
    try {
      let data: unknown;
      if (tab === 'template') data = (await adminService.getUserTemplate(userId)).data;
      else if (tab === 'resumes') data = (await adminService.getUserResumes(userId)).data;
      else if (tab === 'history') data = await adminService.getUserEmailHistory(userId, { page: 1, pageSize: 15 });
      else if (tab === 'smtp') data = (await adminService.getUserSmtpStatus(userId)).data;
      else if (tab === 'logs') data = await adminService.getUserActivityLogs(userId, 1);
      setTabData(prev => ({ ...prev, [tab]: data }));
    } catch { toast.error(`Failed to load ${tab}.`); }
    finally { setTabLoading(false); }
  }, [userId, tabData]);

  useEffect(() => {
    if (activeTab !== 'profile') void loadTab(activeTab);
  }, [activeTab, loadTab]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#2878ED] border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return <p className="text-[#A5B3CC]">User not found.</p>;

  const smtpBadgeVariant = user.smtpStatus === 'Configured' ? 'success' : user.smtpStatus === 'Reauth Required' ? 'warning' : 'default';

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="sm" icon={<ArrowLeft size={16} />} onClick={() => navigate('/admin/users')}>Back</Button>
        <h2 className="text-xl font-bold text-[#F1F5FF]">User Details</h2>
      </div>

      {/* Profile Summary Card */}
      <Card className="min-w-0 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2878ED] to-[#10B9D4] flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
              {user.fullName.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-[#F1F5FF]">{user.fullName}</h3>
              <p className="break-all text-sm text-[#A5B3CC]">{user.email}</p>
              {user.mobileNumber && <p className="text-sm text-[#A5B3CC]">{user.mobileNumber}</p>}
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge variant={user.isActive ? 'success' : 'error'}>{user.isActive ? 'Active' : 'Inactive'}</Badge>
                <Badge variant={smtpBadgeVariant}>{user.smtpStatus}</Badge>
                {user.mustChangePassword && <Badge variant="warning">Must Change Password</Badge>}
              </div>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>Edit Profile</Button>
            <Button variant="secondary" size="sm" onClick={() => setResetOpen(true)}>Reset Password</Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-5 border-t border-[rgba(148,163,184,0.1)]">
          {[
            { label: 'Total Emails', value: user.totalEmails, color: 'text-[#2878ED]' },
            { label: 'Successful', value: user.successfulEmails, color: 'text-[#22C55E]' },
            { label: 'Failed', value: user.failedEmails, color: 'text-[#EF4444]' },
            { label: 'Pending', value: user.pendingEmails, color: 'text-[#F59E0B]' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-[#A5B3CC]">{s.label}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-[#2878ED] to-[#10B9D4] text-white'
                  : 'text-[#A5B3CC] hover:text-[#F1F5FF] hover:bg-[#13223D]'
              }`}>
              <Icon size={14} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <Card className="min-w-0 p-4 sm:p-5">
        {tabLoading && (
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-[#2878ED] border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!tabLoading && activeTab === 'profile' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Full Name', value: user.fullName },
              { label: 'Email', value: user.email },
              { label: 'Mobile', value: user.mobileNumber || '—' },
              { label: 'Account Status', value: user.isActive ? 'Active' : 'Inactive' },
              { label: 'SMTP Status', value: user.smtpStatus },
              { label: 'Has Resume', value: user.hasResume ? 'Yes' : 'No' },
              { label: 'Created Date', value: new Date(user.createdDate).toLocaleString() },
              { label: 'Last Login', value: user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : '—' },
              { label: 'Must Change Password', value: user.mustChangePassword ? 'Yes' : 'No' },
            ].map(f => (
              <div key={f.label} className="bg-[#0B1529] rounded-xl p-3">
                <p className="text-xs text-[#A5B3CC] mb-1">{f.label}</p>
                <p className="text-sm font-medium text-[#F1F5FF]">{f.value}</p>
              </div>
            ))}
          </div>
        )}

        {!tabLoading && activeTab === 'template' && (() => {
          const t = tabData.template as { emailSubject?: string; emailBodyHtml?: string; updatedDate?: string } | null;
          if (!t) return <p className="text-[#A5B3CC] text-sm">No mail template configured.</p>;
          return (
            <div className="space-y-3">
              <div className="bg-[#0B1529] rounded-xl p-3">
                <p className="text-xs text-[#A5B3CC] mb-1">Subject</p>
                <p className="text-sm text-[#F1F5FF]">{t.emailSubject}</p>
              </div>
              <div className="bg-[#0B1529] rounded-xl p-3">
                <p className="text-xs text-[#A5B3CC] mb-1">Last Updated</p>
                <p className="text-sm text-[#F1F5FF]">{t.updatedDate ? new Date(t.updatedDate).toLocaleString() : '—'}</p>
              </div>
              <div className="bg-[#0B1529] rounded-xl p-3">
                <p className="text-xs text-[#A5B3CC] mb-2">Email Body (read-only)</p>
                <div className="text-sm text-[#F1F5FF] max-h-48 overflow-y-auto prose prose-invert prose-sm"
                  dangerouslySetInnerHTML={{ __html: t.emailBodyHtml ?? '' }} />
              </div>
            </div>
          );
        })()}

        {!tabLoading && activeTab === 'resumes' && (() => {
          const resumes = tabData.resumes as Array<{ id: number; resumeName: string; originalFileName: string; fileSize: number; contentType: string; version: number; uploadedAt: string; isActive: boolean }> | null;
          if (!resumes?.length) return <p className="text-[#A5B3CC] text-sm">No resumes uploaded.</p>;
          return (
            <div className="space-y-3">
              {resumes.map(r => (
                <div key={r.id} className="flex flex-col gap-3 bg-[#0B1529] rounded-xl p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F1F5FF]">{r.resumeName}</p>
                    <p className="text-xs text-[#A5B3CC]">{r.originalFileName} · {(r.fileSize / 1024).toFixed(1)} KB · v{r.version}</p>
                    <p className="text-xs text-[#A5B3CC]">Uploaded: {new Date(r.uploadedAt).toLocaleDateString()}</p>
                  </div>
                  <a className="flex-shrink-0" href={adminService.getResumeDownloadUrl(userId, r.id)} target="_blank" rel="noreferrer">
                    <Button variant="secondary" size="sm" icon={<Download size={14} />}>Download</Button>
                  </a>
                </div>
              ))}
            </div>
          );
        })()}

        {!tabLoading && activeTab === 'history' && (() => {
          const hist = tabData.history as { data: Array<{ id: number; senderEmail: string; recipientEmail: string; subject: string; resumeFileName: string; submissionStatus: string; createdDate: string; messageId: string; errorMessage: string }> } | null;
          if (!hist?.data?.length) return <p className="text-[#A5B3CC] text-sm">No email history.</p>;
          return (
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[rgba(148,163,184,0.1)]">
                    {['Sender', 'Recipient', 'Subject', 'Resume', 'Status', 'Date', 'Error'].map(h => (
                      <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-[#A5B3CC] uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {hist.data.map(e => (
                    <tr key={e.id} className="border-b border-[rgba(148,163,184,0.06)]">
                      <td className="px-3 py-2 text-[#A5B3CC] text-xs">{e.senderEmail}</td>
                      <td className="px-3 py-2 text-[#F1F5FF] text-xs">{e.recipientEmail}</td>
                      <td className="px-3 py-2 text-[#A5B3CC] text-xs max-w-[150px] truncate">{e.subject}</td>
                      <td className="px-3 py-2 text-[#A5B3CC] text-xs">{e.resumeFileName || '—'}</td>
                      <td className="px-3 py-2"><StatusBadge status={e.submissionStatus.toLowerCase()} /></td>
                      <td className="px-3 py-2 text-[#A5B3CC] text-xs whitespace-nowrap">{new Date(e.createdDate).toLocaleDateString()}</td>
                      <td className="px-3 py-2 text-[#EF4444] text-xs max-w-[120px] truncate">{e.errorMessage || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}

        {!tabLoading && activeTab === 'smtp' && (() => {
          const smtp = tabData.smtp as { isConfigured?: boolean; requiresReauthentication?: boolean; senderEmail?: string; senderDisplayName?: string; host?: string; port?: number; securityType?: string; lastTestedAt?: string; updatedDate?: string } | null;
          if (!smtp?.isConfigured) return <p className="text-[#A5B3CC] text-sm">SMTP not configured by this user.</p>;
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Sender Email', value: smtp.senderEmail },
                { label: 'Display Name', value: smtp.senderDisplayName },
                { label: 'SMTP Host', value: smtp.host },
                { label: 'SMTP Port', value: String(smtp.port) },
                { label: 'Security Type', value: smtp.securityType },
                { label: 'Status', value: smtp.requiresReauthentication ? 'Reauth Required' : 'Configured' },
                { label: 'Last Verified', value: smtp.lastTestedAt ? new Date(smtp.lastTestedAt).toLocaleString() : '—' },
                { label: 'Last Updated', value: smtp.updatedDate ? new Date(smtp.updatedDate).toLocaleString() : '—' },
              ].map(f => (
                <div key={f.label} className="bg-[#0B1529] rounded-xl p-3">
                  <p className="text-xs text-[#A5B3CC] mb-1">{f.label}</p>
                  <p className="text-sm font-medium text-[#F1F5FF]">{f.value}</p>
                </div>
              ))}
            </div>
          );
        })()}

        {!tabLoading && activeTab === 'logs' && (() => {
          const logs = tabData.logs as { data: Array<{ id: number; action: string; details: string; ipAddress: string; createdDate: string }> } | null;
          if (!logs?.data?.length) return <p className="text-[#A5B3CC] text-sm">No activity logs.</p>;
          return (
            <div className="space-y-2">
              {logs.data.map(l => (
                <div key={l.id} className="flex items-start gap-3 bg-[#0B1529] rounded-xl p-3">
                  <div className="w-2 h-2 rounded-full bg-[#2878ED] mt-1.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#F1F5FF]">{l.action}</p>
                    {l.details && <p className="text-xs text-[#A5B3CC]">{l.details}</p>}
                    <p className="text-xs text-[#A5B3CC] mt-1">{new Date(l.createdDate).toLocaleString()} {l.ipAddress ? `· ${l.ipAddress}` : ''}</p>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </Card>

      <AnimatePresence>
        {editOpen && <EditUserModal userId={userId} onClose={() => setEditOpen(false)} onUpdated={loadUser} />}
        {resetOpen && <ResetPasswordModal userId={userId} userEmail={user.email} onClose={() => setResetOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}
