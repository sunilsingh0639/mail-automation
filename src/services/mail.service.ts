import { apiService } from './api.service';

export const mailService = {
  send: (body: unknown, idempotencyKey: string) => apiService.request<any>('/mail/send', {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(body),
  }),
  sendBatch: (body: unknown, idempotencyKey: string) => apiService.request<any>('/mail/send-batch', {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(body),
  }),
  preview: (body: unknown) => apiService.request<any>('/mail/preview', { method: 'POST', body: JSON.stringify(body) }),
};
