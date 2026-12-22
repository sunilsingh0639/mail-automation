import { db } from './db';
import type { MailTemplate } from '../types';

const DEFAULT_TEMPLATE: Omit<MailTemplate, 'id'> = {
  subject: 'Application for Angular Developer Position',
  bodyHtml: `<p>Dear Hiring Manager,</p><p>I am writing to express my interest in suitable Angular Developer opportunities within your organization.</p><p>Please find my attached resume for your consideration. I would appreciate the opportunity to discuss how my skills and experience align with your requirements.</p><p>Looking forward to hearing from you.</p><p>Best Regards,<br/>[Your Name]</p>`,
  bodyText: `Dear Hiring Manager,\n\nI am writing to express my interest in suitable Angular Developer opportunities within your organization.\n\nPlease find my attached resume for your consideration. I would appreciate the opportunity to discuss how my skills and experience align with your requirements.\n\nLooking forward to hearing from you.\n\nBest Regards,\n[Your Name]`,
  version: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
};

export const templateRepository = {
  async getActive(): Promise<MailTemplate | undefined> {
    const templates = await db.mailTemplates.orderBy('updatedAt').reverse().limit(1).toArray();
    return templates[0];
  },

  async save(data: Omit<MailTemplate, 'id' | 'version' | 'createdAt'>): Promise<MailTemplate> {
    const existing = await templateRepository.getActive();
    const now = new Date();
    if (existing?.id) {
      const updated: MailTemplate = { ...existing, ...data, version: existing.version + 1, updatedAt: now };
      await db.mailTemplates.put(updated);
      return updated;
    }
    const newTemplate: Omit<MailTemplate, 'id'> = { ...data, version: 1, createdAt: now, updatedAt: now };
    const id = await db.mailTemplates.add(newTemplate as MailTemplate);
    return { ...newTemplate, id: id as number };
  },

  async getOrCreateDefault(): Promise<MailTemplate> {
    const existing = await templateRepository.getActive();
    if (existing) return existing;
    const id = await db.mailTemplates.add(DEFAULT_TEMPLATE as MailTemplate);
    return { ...DEFAULT_TEMPLATE, id: id as number };
  },
};
