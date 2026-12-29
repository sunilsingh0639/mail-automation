import { apiService } from './api.service';
import type {
  AutomationDashboard, AutomationSettings, AutomationLog,
  DiscoveredJob, HiringPost, JobApplication, JobPreference, PagedResult,
  AdminAutomationUserSummary, JobProvider
} from '../types/job-automation';

const BASE = '/job-automation';
interface ProviderDiscoveryResult {
  success: boolean;
  jobsAdded: number;
  duplicatesSkipped: number;
  errorMessage?: string;
  httpStatusCode?: number;
  totalJobsFetched: number;
  matchedJobs: number;
  existingJobsMatched: number;
  unmatchedJobs: number;
  invalidRecords: number;
  inBatchDuplicates: number;
  crossProviderDuplicates: number;
  currentUserDatabaseDuplicates: number;
  providers: Array<{
    provider: string;
    status: string;
    jobsFetched: number;
    jobDiscoveryEnabled: boolean;
    message?: string;
  }>;
}

interface ApiResponse<T> { success: boolean; message: string; data: T; }

async function get<T>(path: string): Promise<T> {
  const res = await apiService.request<ApiResponse<T>>(path);
  return res.data;
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  const res = await apiService.request<ApiResponse<T>>(path, {
    method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined
  });
  return res.data;
}

async function put<T>(path: string, body: unknown): Promise<T> {
  const res = await apiService.request<ApiResponse<T>>(path, {
    method: 'PUT', body: JSON.stringify(body)
  });
  return res.data;
}

async function patch<T>(path: string, body: unknown): Promise<T> {
  const res = await apiService.request<ApiResponse<T>>(path, {
    method: 'PATCH', body: JSON.stringify(body)
  });
  return res.data;
}

async function del(path: string): Promise<void> {
  await apiService.request(path, { method: 'DELETE' });
}

export const jobAutomationService = {
  // Feature flag
  getFeatureStatus: () =>
    apiService.request<{ enabled: boolean }>('/job-automation/feature-status').then(r => r),

  // Dashboard
  getDashboard: () => get<AutomationDashboard>(`${BASE}/dashboard`),
  getProviders: () => get<JobProvider[]>(`${BASE}/providers`),
  getJSearchConfiguration: () =>
    get<{ configured: boolean; host: string; apiKeyMasked: string; connected: boolean; lastVerifiedAt?: string }>(`${BASE}/providers/JSearch/configuration`),
  testJSearchConfiguration: (rapidApiKey: string, rapidApiHost: string) =>
    post<unknown>(`${BASE}/providers/JSearch/test`, { rapidApiKey, rapidApiHost }),
  saveJSearchConfiguration: (rapidApiKey: string, rapidApiHost: string) =>
    post<unknown>(`${BASE}/providers/JSearch/configuration`, { rapidApiKey, rapidApiHost }),
  connectProvider: (key: string, accountLabel?: string) =>
    post<ProviderDiscoveryResult | null>(`${BASE}/providers/${encodeURIComponent(key)}/connect`, { accountLabel }),
  disconnectProvider: (key: string) =>
    post<object>(`${BASE}/providers/${encodeURIComponent(key)}/disconnect`),
  discoverJobs: () =>
    post<ProviderDiscoveryResult>(`${BASE}/discover`),
  runNow: () =>
    post<{ jobsMatched: number; newDiscoveries: number }>(`${BASE}/run-now`),

  // Preferences
  getPreferences: () => get<JobPreference | null>(`${BASE}/preferences`),
  savePreferences: (data: Omit<JobPreference, 'id'>) => put<JobPreference>(`${BASE}/preferences`, data),

  // Settings
  getSettings: () => get<AutomationSettings | null>(`${BASE}/settings`),
  saveSettings: (data: Partial<AutomationSettings>) => put<AutomationSettings>(`${BASE}/settings`, data),

  // Hiring Posts
  getHiringPosts: (page = 1, pageSize = 20, status?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (status) params.set('status', status);
    return get<PagedResult<HiringPost>>(`${BASE}/hiring-posts?${params}`);
  },
  createHiringPost: (data: Partial<HiringPost>) => post<HiringPost>(`${BASE}/hiring-posts`, data),
  fetchFromUrl: (url: string) =>
    post<{
      sourceUrl: string;
      title?: string;
      companyName?: string;
      location?: string;
      jobType?: string;
      description?: string;
      extractedEmails: string[];
      textSnippet: string;
      source: string;
    }>(
      `${BASE}/hiring-posts/fetch-url`, { url }
    ),
  updateHiringPostStatus: (id: number, status: string) =>
    patch<HiringPost>(`${BASE}/hiring-posts/${id}/status`, { status }),
  deleteHiringPost: (id: number) => del(`${BASE}/hiring-posts/${id}`),

  // Discovered Jobs
  getDiscoveredJobs: (page = 1, pageSize = 20, status?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (status) params.set('status', status);
    return get<PagedResult<DiscoveredJob>>(`${BASE}/discovered-jobs?${params}`);
  },
  updateDiscoveredJobStatus: (id: number, status: string) =>
    patch<DiscoveredJob>(`${BASE}/discovered-jobs/${id}/status`, { status }),

  // Matching
  runMatching: (hiringPostId?: number) =>
    post<{ jobsMatched: number; newDiscoveries: number }>(`${BASE}/run-matching`, { hiringPostId: hiringPostId ?? null }),

  // Applications
  getApplications: (page = 1, pageSize = 20, status?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (status) params.set('status', status);
    return get<PagedResult<JobApplication>>(`${BASE}/applications?${params}`);
  },
  sendApplication: (data: { discoveredJobId: number; templateId?: number; resumeId?: number; customSubject?: string }) =>
    post<JobApplication>(`${BASE}/applications/send`, data),

  // Logs
  getLogs: (page = 1, pageSize = 50) =>
    get<PagedResult<AutomationLog>>(`${BASE}/logs?page=${page}&pageSize=${pageSize}`),

  // Admin
  admin: {
    getUserSummaries: (page = 1, pageSize = 20) =>
      apiService.request<ApiResponse<PagedResult<AdminAutomationUserSummary>>>(
        `/admin/job-automation/users?page=${page}&pageSize=${pageSize}`
      ).then(r => r.data),
    getUserLogs: (userId: number, page = 1) =>
      apiService.request<ApiResponse<PagedResult<AutomationLog>>>(
        `/admin/job-automation/users/${userId}/logs?page=${page}`
      ).then(r => r.data),
    getStats: () =>
      apiService.request<ApiResponse<Record<string, number>>>('/admin/job-automation/stats').then(r => r.data),
  }
};
