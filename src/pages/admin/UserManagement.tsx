import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, Search, RefreshCw, Eye, Edit, KeyRound, UserCheck, UserX, Trash2, Download } from 'lucide-react';
import { adminService, type AdminUser } from '../../services/admin.service';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { CreateUserModal } from '../../components/admin/CreateUserModal';
import { EditUserModal } from '../../components/admin/EditUserModal';
import { ResetPasswordModal } from '../../components/admin/ResetPasswordModal';
import { AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

function SmtpBadge({ status }: { status: string }) {
  if (status === 'Configured') return <Badge variant="success">Configured</Badge>;
  if (status === 'Reauth Required') return <Badge variant="warning">Reauth Required</Badge>;
  return <Badge variant="default">Not Configured</Badge>;
}

export default function UserManagement() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [smtpFilter, setSmtpFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [editUserId, setEditUserId] = useState<number | null>(null);
  const [resetUserId, setResetUserId] = useState<number | null>(null);
  const [resetUserEmail, setResetUserEmail] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; name: string } | null>(null);
  const [statusConfirm, setStatusConfirm] = useState<{ id: number; name: string; activate: boolean } | null>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>();

  const load = useCallback(async (p = page) => {
    setLoading(true);
    try {
      const res = await adminService.getUsers({ page: p, pageSize: 15, search: search || undefined, status: statusFilter || undefined, smtpStatus: smtpFilter || undefined });
      setUsers(res.data);
      setTotalPages(res.totalPages);
      setTotal(res.total);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, smtpFilter]);

  useEffect(() => { void load(); }, [load]);

  // Auto-open create modal if ?action=create
  useEffect(() => {
    if (searchParams.get('action') === 'create') setCreateOpen(true);
  }, [searchParams]);

  const handleSearch = (val: string) => {
    setSearch(val);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => { setPage(1); }, 400);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await adminService.deleteUser(deleteConfirm.id);
      toast.success('User deleted.');
      setDeleteConfirm(null);
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete user.');
    }
  };

  const handleStatusChange = async () => {
    if (!statusConfirm) return;
    try {
      await adminService.setStatus(statusConfirm.id, statusConfirm.activate);
      toast.success(statusConfirm.activate ? 'User activated.' : 'User deactivated.');
      setStatusConfirm(null);
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleExport = async () => {
    try {
      const blob = await adminService.exportEmailHistory({});
      const url = URL.createObjectURL(blob as Blob);
      const a = document.createElement('a'); a.href = url; a.download = 'users-email-history.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('Export failed.'); }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#F1F5FF]">User Management</h2>
          <p className="text-sm text-[#A5B3CC]">{total} total users</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={handleExport}>Export</Button>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => load()}>Refresh</Button>
          <Button icon={<UserPlus size={16} />} onClick={() => setCreateOpen(true)}>Add New User</Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A5B3CC]" />
            <input value={search} onChange={e => handleSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl pl-9 pr-4 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-[#2878ED]" />
          </div>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-[#2878ED]">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select value={smtpFilter} onChange={e => { setSmtpFilter(e.target.value); setPage(1); }}
            className="bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl px-3 py-2 text-sm text-[#F1F5FF] focus:outline-none focus:border-[#2878ED]">
            <option value="">All SMTP</option>
            <option value="Configured">Configured</option>
            <option value="Not Configured">Not Configured</option>
            <option value="Reauth Required">Reauth Required</option>
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgba(148,163,184,0.1)]">
                {['#', 'Full Name', 'Email', 'Mobile', 'Status', 'Smart Job Automation', 'SMTP', 'Resume', 'Emails', 'Created', 'Last Login', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#A5B3CC] uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={11} className="px-4 py-8 text-center text-[#A5B3CC]">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-[#2878ED] border-t-transparent rounded-full animate-spin" />
                    Loading...
                  </div>
                </td></tr>
              )}
              {!loading && users.length === 0 && (
                <tr><td colSpan={11} className="px-4 py-8 text-center text-[#A5B3CC]">No users found.</td></tr>
              )}
              {!loading && users.map((u, i) => (
                <tr key={u.id} className="border-b border-[rgba(148,163,184,0.06)] hover:bg-[#0B1529]/40 transition-colors">
                  <td className="px-4 py-3 text-[#A5B3CC]">{(page - 1) * 15 + i + 1}</td>
                  <td className="px-4 py-3 font-medium text-[#F1F5FF] whitespace-nowrap">{u.fullName}</td>
                  <td className="px-4 py-3 text-[#A5B3CC] whitespace-nowrap">{u.email}</td>
                  <td className="px-4 py-3 text-[#A5B3CC]">{u.mobileNumber || '—'}</td>
                  <td className="px-4 py-3"><Badge variant={u.isActive ? 'success' : 'error'}>{u.isActive ? 'Active' : 'Inactive'}</Badge></td>
                  <td className="px-4 py-3"><Badge variant={u.smartJobAutomationEnabled ? 'success' : 'default'}>{u.smartJobAutomationEnabled ? 'Enabled' : 'Disabled'}</Badge></td>
                  <td className="px-4 py-3"><SmtpBadge status={u.smtpStatus} /></td>
                  <td className="px-4 py-3"><Badge variant={u.hasResume ? 'success' : 'default'}>{u.hasResume ? 'Yes' : 'No'}</Badge></td>
                  <td className="px-4 py-3 text-[#A5B3CC]">
                    <span className="text-[#22C55E]">{u.successfulEmails}</span>/<span className="text-[#EF4444]">{u.failedEmails}</span>/{u.totalEmails}
                  </td>
                  <td className="px-4 py-3 text-[#A5B3CC] whitespace-nowrap">{new Date(u.createdDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-[#A5B3CC] whitespace-nowrap">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => navigate(`/admin/users/${u.id}`)} title="View Details"
                        className="p-1.5 rounded-lg text-[#A5B3CC] hover:text-[#2878ED] hover:bg-[#2878ED]/10 transition-colors">
                        <Eye size={14} />
                      </button>
                      <button onClick={() => setEditUserId(u.id)} title="Edit"
                        className="p-1.5 rounded-lg text-[#A5B3CC] hover:text-[#10B9D4] hover:bg-[#10B9D4]/10 transition-colors">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => { setResetUserId(u.id); setResetUserEmail(u.email); }} title="Reset Password"
                        className="p-1.5 rounded-lg text-[#A5B3CC] hover:text-[#F59E0B] hover:bg-[#F59E0B]/10 transition-colors">
                        <KeyRound size={14} />
                      </button>
                      {u.isActive ? (
                        <button onClick={() => setStatusConfirm({ id: u.id, name: u.fullName, activate: false })} title="Deactivate"
                          className="p-1.5 rounded-lg text-[#A5B3CC] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors">
                          <UserX size={14} />
                        </button>
                      ) : (
                        <button onClick={() => setStatusConfirm({ id: u.id, name: u.fullName, activate: true })} title="Activate"
                          className="p-1.5 rounded-lg text-[#A5B3CC] hover:text-[#22C55E] hover:bg-[#22C55E]/10 transition-colors">
                          <UserCheck size={14} />
                        </button>
                      )}
                      <button onClick={() => setDeleteConfirm({ id: u.id, name: u.fullName })} title="Delete"
                        className="p-1.5 rounded-lg text-[#A5B3CC] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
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

      {/* Modals */}
      <AnimatePresence>
        {createOpen && <CreateUserModal onClose={() => setCreateOpen(false)} onCreated={() => { setPage(1); void load(1); }} />}
        {editUserId && <EditUserModal userId={editUserId} onClose={() => setEditUserId(null)} onUpdated={() => void load()} />}
        {resetUserId && <ResetPasswordModal userId={resetUserId} userEmail={resetUserEmail} onClose={() => setResetUserId(null)} />}
      </AnimatePresence>

      <ConfirmDialog
        open={!!deleteConfirm}
        title="Delete User"
        message={`Are you sure you want to delete "${deleteConfirm?.name}"? This will soft-delete the account. All email history and data will be preserved but the user cannot log in.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirm(null)}
      />
      <ConfirmDialog
        open={!!statusConfirm}
        title={statusConfirm?.activate ? 'Activate User' : 'Deactivate User'}
        message={statusConfirm?.activate
          ? `Activate "${statusConfirm?.name}"? They will be able to log in and send emails.`
          : `Deactivate "${statusConfirm?.name}"? They will not be able to log in or send emails. Existing data is preserved.`}
        confirmLabel={statusConfirm?.activate ? 'Activate' : 'Deactivate'}
        variant={statusConfirm?.activate ? 'primary' : 'danger'}
        onConfirm={handleStatusChange}
        onCancel={() => setStatusConfirm(null)}
      />
    </div>
  );
}
