import { apiService } from './api.service';

export const gmailService = {
  authUrl: () => apiService.request<any>('/google/auth-url'),
  account: () => apiService.request<any>('/google/account'),
  disconnect: () => apiService.request<any>('/google/disconnect', { method: 'POST' }),
  send: (body: any, idempotencyKey: string) => apiService.request<any>('/mail/send', {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(body),
  }),
  sendBatch: (body: any, idempotencyKey: string) => apiService.request<any>('/mail/send-batch', {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(body),
  }),
  preview: (body: any) => apiService.request<any>('/mail/preview', { method: 'POST', body: JSON.stringify(body) }),
};
