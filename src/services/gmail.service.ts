import { authService } from './auth.service';

function toBase64Url(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function uint8ToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  bytes.forEach(b => binary += String.fromCharCode(b));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function buildMimeMessage(params: {
  to: string;
  from: string;
  subject: string;
  bodyHtml: string;
  resumeBlob: Blob;
  resumeFileName: string;
}): Promise<string> {
  const boundary = `boundary_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const resumeBytes = new Uint8Array(await params.resumeBlob.arrayBuffer());
  const resumeB64 = uint8ToBase64Url(resumeBytes);
  const mimeType = params.resumeBlob.type || 'application/octet-stream';

  const raw = [
    `From: ${params.from}`,
    `To: ${params.to}`,
    `Subject: =?UTF-8?B?${toBase64Url(params.subject)}?=`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    toBase64Url(params.bodyHtml),
    '',
    `--${boundary}`,
    `Content-Type: ${mimeType}; name="${params.resumeFileName}"`,
    'Content-Transfer-Encoding: base64',
    `Content-Disposition: attachment; filename="${params.resumeFileName}"`,
    '',
    resumeB64,
    '',
    `--${boundary}--`,
  ].join('\r\n');

  return toBase64Url(raw);
}

export const gmailService = {
  async sendEmail(params: {
    to: string;
    from: string;
    subject: string;
    bodyHtml: string;
    resumeBlob: Blob;
    resumeFileName: string;
  }): Promise<string> {
    const token = await authService.getValidToken();
    const raw = await buildMimeMessage(params);

    const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      const msg = err?.error?.message || `Gmail API error: ${response.status}`;
      if (response.status === 429 || msg.toLowerCase().includes('rate limit') || msg.toLowerCase().includes('quota')) {
        throw new Error('RATE_LIMIT: ' + msg);
      }
      throw new Error(msg);
    }

    const data = await response.json();
    return data.id as string;
  },
};
