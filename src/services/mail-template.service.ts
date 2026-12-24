import { apiService } from './api.service';

export const mailTemplateService = {
  list: () => apiService.request<any>('/mail-templates'),
  get: (id: number) => apiService.request<any>(`/mail-templates/${id}`),
  create: (body: any) => apiService.request<any>('/mail-templates', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: number, body: any) => apiService.request<any>(`/mail-templates/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id: number) => apiService.request<any>(`/mail-templates/${id}`, { method: 'DELETE' }),
  setDefault: (id: number) => apiService.request<any>(`/mail-templates/${id}/set-default`, { method: 'PUT' }),
};
