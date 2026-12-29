import { apiService } from './api.service';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface PagedResponse<T> {
  success: boolean;
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string | null;
  isActive: boolean;
  smartJobAutomationEnabled: boolean;
  smtpStatus: string;
  hasResume: boolean;
  totalEmails: number;
  successfulEmails: number;
  failedEmails: number;
  createdDate: string;
  lastLoginAt: string | null;
}

export interface AdminUserDetail {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string | null;
  isActive: boolean;
  smartJobAutomationEnabled: boolean;
  mustChangePassword: boolean;
  smtpStatus: string;
  hasResume: boolean;
  totalEmails: number;
  successfulEmails: number;
  failedEmails: number;
  pendingEmails: number;
  createdDate: string;
  lastLoginAt: string | null;
  createdBy: number | null;
}

export interface AdminDashboardData {
  stats: {
    totalUsers: number;
    activeUsers: number;
    inactiveUsers: number;
    smtpConfigured: number;
    smtpNotConfigured: number;
    smtpReauth: number;
    totalEmails: number;
    successEmails: number;
    failedEmails: number;
    pendingEmails: number;
    emailsToday: number;
  };
  charts: {
    daily: { date: string; sent: number; failed: number }[];
    statusDist: { name: string; value: number }[];
    userActivity: { name: string; emails: number }[];
    regChart: { date: string; count: number }[];
  };
  recentUsers: { id: number; fullName: string; email: string; isActive: boolean; createdDate: string; lastLoginAt: string | null }[];
  recentEmails: { id: number; senderEmail: string; recipientEmail: string; subject: string; submissionStatus: string; createdDate: string; userName: string }[];
}

export interface CreateUserPayload {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  mobileNumber?: string;
  isActive: boolean;
  smartJobAutomationEnabled: boolean;
}

export interface UpdateUserPayload {
  fullName: string;
  mobileNumber?: string;
  isActive: boolean;
  smartJobAutomationEnabled: boolean;
}

export const adminService = {
  dashboard: () => apiService.request<ApiResponse<AdminDashboardData>>('/admin/dashboard'),

  getUsers: (params: { page?: number; pageSize?: number; search?: string; status?: string; smtpStatus?: string }) => {
    const q = new URLSearchParams();
    if (params.page) q.set('page', String(params.page));
    if (params.pageSize) q.set('pageSize', String(params.pageSize));
    if (params.search) q.set('search', params.search);
    if (params.status) q.set('status', params.status);
    if (params.smtpStatus) q.set('smtpStatus', params.smtpStatus);
    return apiService.request<PagedResponse<AdminUser>>(`/admin/users?${q}`);
  },

  createUser: (payload: CreateUserPayload) =>
    apiService.request<ApiResponse<{ id: number }>>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getUser: (id: number) => apiService.request<ApiResponse<AdminUserDetail>>(`/admin/users/${id}`),

  updateUser: (id: number, payload: UpdateUserPayload) =>
    apiService.request<ApiResponse<null>>(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  setStatus: (id: number, isActive: boolean) =>
    apiService.request<ApiResponse<null>>(`/admin/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),

  resetPassword: (id: number, newPassword: string, confirmPassword: string) =>
    apiService.request<ApiResponse<null>>(`/admin/users/${id}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword, confirmPassword }),
    }),

  deleteUser: (id: number) =>
    apiService.request<ApiResponse<null>>(`/admin/users/${id}`, { method: 'DELETE' }),

  getUserTemplate: (id: number) => apiService.request<ApiResponse<unknown>>(`/admin/users/${id}/template`),
  getUserResumes: (id: number) => apiService.request<ApiResponse<unknown[]>>(`/admin/users/${id}/resumes`),
  getUserEmailHistory: (id: number, params: { page?: number; pageSize?: number; search?: string; status?: string }) => {
    const q = new URLSearchParams();
    if (params.page) q.set('page', String(params.page));
    if (params.pageSize) q.set('pageSize', String(params.pageSize));
    if (params.search) q.set('search', params.search);
    if (params.status) q.set('status', params.status);
    return apiService.request<PagedResponse<unknown>>(`/admin/users/${id}/email-history?${q}`);
  },
  getUserSmtpStatus: (id: number) => apiService.request<ApiResponse<unknown>>(`/admin/users/${id}/smtp-status`),
  getUserActivityLogs: (id: number, page = 1) =>
    apiService.request<PagedResponse<unknown>>(`/admin/users/${id}/activity-logs?page=${page}&pageSize=20`),

  getAllEmailHistory: (params: { page?: number; pageSize?: number; search?: string; status?: string; userId?: number }) => {
    const q = new URLSearchParams();
    if (params.page) q.set('page', String(params.page));
    if (params.pageSize) q.set('pageSize', String(params.pageSize));
    if (params.search) q.set('search', params.search);
    if (params.status) q.set('status', params.status);
    if (params.userId) q.set('userId', String(params.userId));
    return apiService.request<PagedResponse<unknown>>(`/admin/email-history?${q}`);
  },

  exportEmailHistory: (params: { status?: string; userId?: number }) => {
    const q = new URLSearchParams();
    if (params.status) q.set('status', params.status);
    if (params.userId) q.set('userId', String(params.userId));
    return apiService.request<Blob>(`/admin/email-history/export?${q}`);
  },

  getActivityLogs: (page = 1) =>
    apiService.request<PagedResponse<unknown>>(`/admin/activity-logs?page=${page}&pageSize=20`),

  getResumeDownloadUrl: (userId: number, resumeId: number) =>
    `${apiService.API_BASE_URL}/admin/users/${userId}/resumes/${resumeId}/download`,
};
