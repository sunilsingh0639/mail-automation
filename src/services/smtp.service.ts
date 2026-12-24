import { apiService } from './api.service';

export interface SmtpStatus {
  isConfigured: boolean;
  requiresReauthentication: boolean;
  senderEmail: string | null;
  senderDisplayName: string;
  host: string;
  port: number;
  securityType: string;
  lastTestedAt: string | null;
  updatedAt: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface SmtpConfigurationRequest {
  senderEmail?: string;
  senderDisplayName: string;
  appPassword: string;
  host: string;
  port: number;
  securityType: string;
}

export const smtpService = {
  status: () => apiService.request<ApiResponse<SmtpStatus>>('/smtp/status'),
  configuration: () => apiService.request<ApiResponse<SmtpStatus>>('/smtp/configuration'),
  testConnection: (payload?: SmtpConfigurationRequest) =>
    apiService.request<ApiResponse<SmtpStatus>>('/smtp/test-connection', {
      method: 'POST',
      body: JSON.stringify(payload ?? {}),
    }),
  save: (payload: SmtpConfigurationRequest) =>
    apiService.request<ApiResponse<SmtpStatus>>('/smtp/configuration', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  disconnect: () => apiService.request<ApiResponse<SmtpStatus>>('/smtp/configuration', { method: 'DELETE' }),
};
