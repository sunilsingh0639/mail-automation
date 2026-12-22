import { db } from './db';
import type { EmailHistory, EmailStatus } from '../types';

export const historyRepository = {
  async add(record: Omit<EmailHistory, 'id'>): Promise<number> {
    return db.emailHistory.add(record as EmailHistory) as Promise<number>;
  },

  async updateStatus(id: number, status: EmailStatus, extra?: Partial<EmailHistory>): Promise<void> {
    await db.emailHistory.update(id, { status, ...extra });
  },

  async getAll(): Promise<EmailHistory[]> {
    return db.emailHistory.orderBy('createdAt').reverse().toArray();
  },

  async getByBatch(batchId: string): Promise<EmailHistory[]> {
    return db.emailHistory.where('batchId').equals(batchId).toArray();
  },

  async getStats() {
    const all = await db.emailHistory.toArray();
    return {
      total: all.length,
      sent: all.filter(e => e.status === 'sent').length,
      failed: all.filter(e => e.status === 'failed').length,
      pending: all.filter(e => e.status === 'pending').length,
      unique: new Set(all.map(e => e.recipientEmail)).size,
    };
  },

  async clearAll(): Promise<void> {
    await db.emailHistory.clear();
  },

  async delete(id: number): Promise<void> {
    await db.emailHistory.delete(id);
  },
};
