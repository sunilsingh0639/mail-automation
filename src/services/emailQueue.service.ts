import { gmailService } from './gmail.service';
import { historyRepository } from '../database/history.repository';
import type { Recipient, Resume, MailTemplate, SendingProgress } from '../types';

type ProgressCallback = (progress: SendingProgress) => void;

let isCancelled = false;
let isPaused = false;
let isRunning = false;

export const emailQueueService = {
  isRunning: () => isRunning,
  isPaused: () => isPaused,

  pause() { isPaused = true; },
  resume() { isPaused = false; },
  cancel() { isCancelled = true; isPaused = false; },

  async sendBatch(params: {
    batchId: string;
    recipients: Recipient[];
    template: MailTemplate;
    resume: Resume;
    senderEmail: string;
    onProgress: ProgressCallback;
  }): Promise<void> {
    const { batchId, recipients, template, resume, senderEmail, onProgress } = params;
    isCancelled = false;
    isPaused = false;
    isRunning = true;

    const historyIds: number[] = [];
    for (const r of recipients) {
      const id = await historyRepository.add({
        batchId,
        recipientEmail: r.email,
        companyName: r.companyName,
        subject: template.subject,
        body: template.bodyHtml,
        resumeFileName: resume.fileName,
        resumeVersion: resume.version,
        status: 'pending',
        createdAt: new Date(),
      });
      historyIds.push(id);
    }

    let sent = 0, failed = 0;
    const total = recipients.length;

    for (let i = 0; i < recipients.length; i++) {
      if (isCancelled) {
        for (let j = i; j < recipients.length; j++) {
          await historyRepository.updateStatus(historyIds[j], 'cancelled');
        }
        break;
      }

      while (isPaused && !isCancelled) {
        await new Promise(r => setTimeout(r, 500));
      }
      if (isCancelled) break;

      const recipient = recipients[i];
      await historyRepository.updateStatus(historyIds[i], 'processing');

      onProgress({
        total, sent, failed,
        remaining: total - i - 1,
        current: recipient.email,
        status: 'running',
        percentage: Math.round((i / total) * 100),
      });

      try {
        const gmailId = await gmailService.sendEmail({
          to: recipient.email,
          from: senderEmail,
          subject: template.subject,
          bodyText: template.bodyText,
          bodyHtml: template.bodyHtml,
          resumeBlob: resume.fileBlob,
          resumeFileName: resume.fileName,
        });
        await historyRepository.updateStatus(historyIds[i], 'sent', { gmailMessageId: gmailId, sentAt: new Date() });
        sent++;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        const isRateLimit = msg.startsWith('RATE_LIMIT:');
        await historyRepository.updateStatus(historyIds[i], isRateLimit ? 'unknown' : 'failed', { errorMessage: msg });
        failed++;
        if (isRateLimit) {
          for (let j = i + 1; j < recipients.length; j++) {
            await historyRepository.updateStatus(historyIds[j], 'cancelled');
          }
          isRunning = false;
          onProgress({ total, sent, failed, remaining: 0, status: 'cancelled', percentage: 100 });
          return;
        }
      }

      if (i < recipients.length - 1) await new Promise(r => setTimeout(r, 1000));
    }

    isRunning = false;
    onProgress({
      total, sent, failed, remaining: 0,
      status: isCancelled ? 'cancelled' : 'completed',
      percentage: 100,
    });
  },
};
