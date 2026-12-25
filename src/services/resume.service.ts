import { apiService } from './api.service';

export const resumeService = {
  list: () => apiService.request<any>('/resumes'),
  upload: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiService.request<any>('/resumes/upload', { method: 'POST', body: form });
  },
  replace: (id: number, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiService.request<any>(`/resumes/${id}/replace`, { method: 'PUT', body: form });
  },
  delete: (id: number) => apiService.request<any>(`/resumes/${id}`, { method: 'DELETE' }),
  setDefault: (id: number) => apiService.request<any>(`/resumes/${id}/set-default`, { method: 'PUT' }),
  downloadUrl: (id: number) => `${apiService.API_BASE_URL}/resumes/${id}/download`,
  previewUrl: (id: number) => `${apiService.API_BASE_URL}/resumes/${id}/preview`,
};
