import { apiService } from './api.service';

export interface AppUser {
  email: string;
  name: string;
  role: 'User' | 'SuperAdmin';
  mustChangePassword?: boolean;
  smartJobAutomationEnabled?: boolean;
}

export interface AuthSession {
  authenticated: boolean;
  user: AppUser | null;
  senderEmail: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const authService = {
  session: () => apiService.request<ApiResponse<AuthSession>>('/auth/session'),
  signIn: (email: string, password: string) =>
    apiService.request<ApiResponse<Omit<AuthSession, 'authenticated'>>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  signOut: () => apiService.request<void>('/auth/logout', { method: 'POST' }),
  changePassword: (currentPassword: string, newPassword: string, confirmPassword: string) =>
    apiService.request<ApiResponse<null>>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    }),
};
