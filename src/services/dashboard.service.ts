import { apiService } from './api.service';

export const dashboardService = {
  summary: () => apiService.request<any>('/dashboard/summary'),
  statistics: () => apiService.request<any>('/dashboard/statistics'),
  recentActivity: () => apiService.request<any>('/dashboard/recent-activity'),
};
