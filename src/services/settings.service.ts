import { apiService } from './api.service';

export const settingsService = {
  get: () => apiService.request<any>('/settings'),
  update: (body: any) => apiService.request<any>('/settings', { method: 'PUT', body: JSON.stringify(body) }),
};
