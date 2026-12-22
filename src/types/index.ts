export interface MailTemplate {
  id?: number;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Resume {
  id?: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileBlob: Blob;
  version: number;
  isActive: boolean;
  uploadedAt: Date;
  updatedAt: Date;
}

export type EmailStatus = 'pending' | 'processing' | 'sent' | 'failed' | 'cancelled' | 'unknown';

export interface EmailHistory {
  id?: number;
  batchId: string;
  recipientEmail: string;
  companyName?: string;
  subject: string;
  body: string;
  resumeFileName: string;
  resumeVersion: number;
  status: EmailStatus;
  gmailMessageId?: string;
  errorMessage?: string;
  createdAt: Date;
  sentAt?: Date;
}

export interface EmailBatch {
  id?: number;
  batchId: string;
  templateSnapshot: string;
  resumeVersion: number;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  pendingCount: number;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  createdAt: Date;
  completedAt?: Date;
}

export interface AppSettings {
  id?: number;
  senderName: string;
  duplicateProtection: boolean;
  emailSignature: string;
  theme: 'dark';
  updatedAt: Date;
}

export interface Recipient {
  id: string;
  email: string;
  companyName?: string;
  recipientName?: string;
  source: 'manual' | 'ocr' | 'excel';
  isValid: boolean;
  isSelected: boolean;
  validationError?: string;
  previouslySent?: boolean;
}

export interface GmailUser {
  email: string;
  name: string;
  picture: string;
  accessToken: string;
}

export interface SendingProgress {
  total: number;
  sent: number;
  failed: number;
  remaining: number;
  current?: string;
  status: 'idle' | 'running' | 'paused' | 'completed' | 'cancelled';
  percentage: number;
}
