import { apiService } from './api.service';

export const emailHistoryService = {
  list: (page = 1, pageSize = 15, search = '', status = 'all') =>
    apiService.request<any>(`/email-history?page=${page}&pageSize=${pageSize}&search=${encodeURIComponent(search)}&status=${encodeURIComponent(status)}`),
  delete: (id: number) => apiService.request<any>(`/email-history/${id}`, { method: 'DELETE' }),
  exportUrl: (search = '', status = 'all') =>
    `${apiService.API_BASE_URL}/email-history/export?search=${encodeURIComponent(search)}&status=${encodeURIComponent(status)}`,
};
