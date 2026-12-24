import type { GmailUser } from '../types';
import { gmailService } from './gmail.service';
import { apiService } from './api.service';

export const authService = {
  async init(): Promise<void> {},
  async signIn(): Promise<GmailUser> {
    const popup = window.open(
      'about:blank',
      'careerMailerGoogleAuth',
      'popup=yes,width=520,height=680'
    );
    if (!popup) throw new Error('Google sign-in popup was blocked. Allow popups and try again.');

    return new Promise<GmailUser>((resolve, reject) => {
      let settled = false;
      const backendOrigin = new URL(apiService.API_BASE_URL).origin;

      const finish = (error?: Error, user?: GmailUser) => {
        if (settled) return;
        settled = true;
        window.removeEventListener('message', handleMessage);
        window.clearInterval(closeWatcher);
        window.clearTimeout(timeout);
        if (error) reject(error);
        else if (user) resolve(user);
        else reject(new Error('Google sign-in did not return an account.'));
      };

      const handleMessage = (event: MessageEvent) => {
        if (
          event.origin !== backendOrigin ||
          event.source !== popup ||
          event.data?.type !== 'careermailer-google-oauth'
        ) return;

        if (!event.data.success) {
          finish(new Error(event.data.message || 'Google authorization failed.'));
          return;
        }

        gmailService.account()
          .then(response => {
            const account = response.data;
            if (!account?.connected || !account.email) {
              finish(new Error('Google account connection could not be verified.'));
              return;
            }
            finish(undefined, {
              email: account.email,
              name: account.email,
              picture: '',
              accessToken: '',
            });
          })
          .catch(error => finish(error instanceof Error ? error : new Error('Unable to verify the Google account.')));
      };

      const closeWatcher = window.setInterval(() => {
        if (popup.closed) finish(new Error('Google sign-in popup was closed before authorization completed.'));
      }, 400);
      const timeout = window.setTimeout(() => {
        popup.close();
        finish(new Error('Google sign-in timed out. Please try again.'));
      }, 5 * 60 * 1000);

      window.addEventListener('message', handleMessage);
      gmailService.authUrl()
        .then(response => {
          if (!response?.data?.url) throw new Error('The backend did not return a Google authorization URL.');
          popup.location.href = response.data.url;
        })
        .catch(error => {
          popup.close();
          finish(error instanceof Error ? error : new Error('Unable to start Google sign-in.'));
        });
    });
  },
  async getValidToken(): Promise<string> {
    throw new Error('Google access tokens are managed securely by the backend');
  },
  signOut(): void {},
  isTokenValid(): boolean {
    return false;
  },
};
