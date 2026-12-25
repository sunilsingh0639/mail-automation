import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, UserCheck, UserX, Mail, CheckCircle, XCircle, Clock,
  TrendingUp, Wifi, WifiOff, AlertTriangle, UserPlus, List, History
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { adminService, type AdminDashboardData } from '../../services/admin.service';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import toast from 'react-hot-toast';

const PIE_COLORS = ['#22C55E', '#EF4444', '#F59E0B', '#2878ED', '#A5B3CC'];

function StatCard({ icon: Icon, label, value, color, sub }: {
  icon: React.ElementType; label: string; value: number; color: string; sub?: string;
}) {
  return (
    <Card className="min-w-0 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#A5B3CC]">{label}</p>
          <p className="text-3xl font-bold text-[#F1F5FF] mt-1">{value.toLocaleString()}</p>
          {sub && <p className="text-xs text-[#A5B3CC] mt-1">{sub}</p>}
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </Card>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await adminService.dashboard();
      setData(res.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>
    </div>
  );

  if (!data) return null;
  const { stats, charts, recentUsers, recentEmails } = data;

  return (
    <div className="space-y-6">
      {/* User Stats */}
      <div>
        <h2 className="text-sm font-semibold text-[#A5B3CC] uppercase tracking-wider mb-3">User Overview</h2>
        <div className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard icon={Users} label="Total Users" value={stats.totalUsers} color="bg-[#2878ED]" />
          <StatCard icon={UserCheck} label="Active Users" value={stats.activeUsers} color="bg-[#22C55E]" />
          <StatCard icon={UserX} label="Inactive Users" value={stats.inactiveUsers} color="bg-[#EF4444]" />
          <StatCard icon={Wifi} label="SMTP Configured" value={stats.smtpConfigured} color="bg-[#10B9D4]" />
          <StatCard icon={WifiOff} label="SMTP Not Set" value={stats.smtpNotConfigured} color="bg-[#A5B3CC]" />
          <StatCard icon={AlertTriangle} label="Reauth Required" value={stats.smtpReauth} color="bg-[#F59E0B]" />
        </div>
      </div>

      {/* Email Stats */}
      <div>
        <h2 className="text-sm font-semibold text-[#A5B3CC] uppercase tracking-wider mb-3">Email Overview</h2>
        <div className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard icon={Mail} label="Total Emails" value={stats.totalEmails} color="bg-[#2878ED]" />
          <StatCard icon={CheckCircle} label="Successful" value={stats.successEmails} color="bg-[#22C55E]" />
          <StatCard icon={XCircle} label="Failed" value={stats.failedEmails} color="bg-[#EF4444]" />
          <StatCard icon={Clock} label="Pending" value={stats.pendingEmails} color="bg-[#F59E0B]" />
          <StatCard icon={TrendingUp} label="Sent Today" value={stats.emailsToday} color="bg-[#10B9D4]" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="min-w-0 p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-4">Email Activity (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={charts.daily}>
              <defs>
                <linearGradient id="sent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="failed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="date" tick={{ fill: '#A5B3CC', fontSize: 11 }} />
              <YAxis tick={{ fill: '#A5B3CC', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#13223D', border: '1px solid rgba(148,163,184,0.18)', borderRadius: 12 }} />
              <Legend />
              <Area type="monotone" dataKey="sent" stroke="#22C55E" fill="url(#sent)" strokeWidth={2} />
              <Area type="monotone" dataKey="failed" stroke="#EF4444" fill="url(#failed)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="min-w-0 p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-4">Email Status Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={charts.statusDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {charts.statusDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#13223D', border: '1px solid rgba(148,163,184,0.18)', borderRadius: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="min-w-0 p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-4">User-wise Email Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={charts.userActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="name" tick={{ fill: '#A5B3CC', fontSize: 10 }} />
              <YAxis tick={{ fill: '#A5B3CC', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#13223D', border: '1px solid rgba(148,163,184,0.18)', borderRadius: 12 }} />
              <Bar dataKey="emails" fill="#2878ED" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="min-w-0 p-5">
          <h3 className="text-sm font-semibold text-[#F1F5FF] mb-4">User Registration (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={charts.regChart}>
              <defs>
                <linearGradient id="reg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B9D4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B9D4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="date" tick={{ fill: '#A5B3CC', fontSize: 11 }} />
              <YAxis tick={{ fill: '#A5B3CC', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#13223D', border: '1px solid rgba(148,163,184,0.18)', borderRadius: 12 }} />
              <Area type="monotone" dataKey="count" stroke="#10B9D4" fill="url(#reg)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-[#F1F5FF] mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <Button icon={<UserPlus size={16} />} onClick={() => navigate('/admin/users?action=create')}>
            Create New User
          </Button>
          <Button variant="secondary" icon={<List size={16} />} onClick={() => navigate('/admin/users')}>
            Manage Users
          </Button>
          <Button variant="secondary" icon={<History size={16} />} onClick={() => navigate('/admin/email-history')}>
            View Email History
          </Button>
        </div>
      </Card>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#F1F5FF]">Recent Users</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/users')}>View All</Button>
          </div>
          <div className="space-y-3">
            {recentUsers.length === 0 && <p className="text-sm text-[#A5B3CC]">No users yet.</p>}
            {recentUsers.map(u => (
              <div key={u.id} className="flex items-center justify-between py-2 border-b border-[rgba(148,163,184,0.08)] last:border-0">
                <div>
                  <p className="text-sm font-medium text-[#F1F5FF]">{u.fullName}</p>
                  <p className="text-xs text-[#A5B3CC]">{u.email}</p>
                </div>
                <Badge variant={u.isActive ? 'success' : 'error'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#F1F5FF]">Recent Email Activity</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/email-history')}>View All</Button>
          </div>
          <div className="space-y-3">
            {recentEmails.length === 0 && <p className="text-sm text-[#A5B3CC]">No email activity yet.</p>}
            {recentEmails.map(e => (
              <div key={e.id} className="flex items-center justify-between py-2 border-b border-[rgba(148,163,184,0.08)] last:border-0">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#F1F5FF] truncate">{e.recipientEmail}</p>
                  <p className="text-xs text-[#A5B3CC] truncate">{e.userName} · {e.subject}</p>
                </div>
                <Badge variant={
                  e.submissionStatus.toLowerCase() === 'sent' ? 'success' :
                  e.submissionStatus.toLowerCase() === 'failed' ? 'error' : 'pending'
                }>{e.submissionStatus}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
