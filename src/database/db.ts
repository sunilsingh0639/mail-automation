import Dexie, { type Table } from 'dexie';
import type { MailTemplate, Resume, EmailHistory, EmailBatch, AppSettings } from '../types';

class CareerMailerDB extends Dexie {
  mailTemplates!: Table<MailTemplate>;
  resumes!: Table<Resume>;
  emailHistory!: Table<EmailHistory>;
  emailBatches!: Table<EmailBatch>;
  appSettings!: Table<AppSettings>;

  constructor() {
    super('CareerMailerDB');
    this.version(1).stores({
      mailTemplates: '++id, updatedAt',
      resumes: '++id, isActive, uploadedAt',
      emailHistory: '++id, batchId, recipientEmail, status, createdAt',
      emailBatches: '++id, batchId, status, createdAt',
      appSettings: '++id',
    });
    this.version(2).stores({
      mailTemplates: '++id, updatedAt',
      resumes: '++id, uploadedAt',
      emailHistory: '++id, batchId, recipientEmail, status, createdAt',
      emailBatches: '++id, batchId, status, createdAt',
      appSettings: '++id',
    });
  }
}

export const db = new CareerMailerDB();
