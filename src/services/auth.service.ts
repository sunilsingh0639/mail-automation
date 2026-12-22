import type { GmailUser } from '../types';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string;
const SCOPES = 'https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email';

let tokenClient: google.accounts.oauth2.TokenClient | null = null;
let currentToken: string | null = null;
let tokenExpiry: number | null = null;

declare global {
  interface Window {
    google: typeof google;
  }
}

function waitForGsi(): Promise<void> {
  return new Promise((resolve) => {
    if (window.google?.accounts?.oauth2) { resolve(); return; }
    const interval = setInterval(() => {
      if (window.google?.accounts?.oauth2) { clearInterval(interval); resolve(); }
    }, 100);
    setTimeout(() => { clearInterval(interval); resolve(); }, 10000);
  });
}

export const authService = {
  async init(): Promise<void> {
    await waitForGsi();
    if (!CLIENT_ID) throw new Error('VITE_GOOGLE_CLIENT_ID is not configured');
  },

  async signIn(): Promise<GmailUser> {
    await waitForGsi();
    if (!CLIENT_ID) throw new Error('Google Client ID not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.');

    return new Promise((resolve, reject) => {
      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: async (response) => {
          if (response.error) { reject(new Error(response.error)); return; }
          currentToken = response.access_token;
          tokenExpiry = Date.now() + (response.expires_in as number) * 1000;
          try {
            const userInfo = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${currentToken}` },
            }).then(r => r.json());
            resolve({
              email: userInfo.email,
              name: userInfo.name,
              picture: userInfo.picture,
              accessToken: currentToken!,
            });
          } catch (e) { reject(e); }
        },
      });
      tokenClient.requestAccessToken({ prompt: 'consent' });
    });
  },

  async getValidToken(): Promise<string> {
    if (currentToken && tokenExpiry && Date.now() < tokenExpiry - 60000) return currentToken;
    return new Promise((resolve, reject) => {
      if (!tokenClient) { reject(new Error('Not authenticated')); return; }
      tokenClient.requestAccessToken({ prompt: '' });
      const originalCallback = (tokenClient as any).callback;
      (tokenClient as any).callback = (response: google.accounts.oauth2.TokenResponse) => {
        if (response.error) { reject(new Error(response.error)); return; }
        currentToken = response.access_token;
        tokenExpiry = Date.now() + (response.expires_in as number) * 1000;
        resolve(currentToken);
        (tokenClient as any).callback = originalCallback;
      };
    });
  },

  signOut(): void {
    if (currentToken) {
      window.google?.accounts?.oauth2?.revoke(currentToken, () => {});
    }
    currentToken = null;
    tokenExpiry = null;
    tokenClient = null;
  },

  isTokenValid(): boolean {
    return !!(currentToken && tokenExpiry && Date.now() < tokenExpiry - 60000);
  },
};
