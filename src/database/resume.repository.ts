import { db } from './db';
import type { Resume } from '../types';

export const resumeRepository = {
  async getActive(): Promise<Resume | undefined> {
    return db.resumes.toCollection().filter(resume => resume.isActive).first();
  },

  async save(data: Omit<Resume, 'id' | 'version' | 'isActive' | 'uploadedAt' | 'updatedAt'>): Promise<Resume> {
    await db.resumes.toCollection().filter(resume => resume.isActive).modify({ isActive: false });
    const now = new Date();
    const resume: Omit<Resume, 'id'> = { ...data, version: 1, isActive: true, uploadedAt: now, updatedAt: now };
    const id = await db.resumes.add(resume as Resume);
    return { ...resume, id: id as number };
  },

  async delete(id: number): Promise<void> {
    await db.resumes.delete(id);
  },
};
