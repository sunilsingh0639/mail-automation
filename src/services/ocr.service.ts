import { createWorker } from 'tesseract.js';

export interface OcrResult {
  text: string;
  emails: string[];
  confidence: number;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;

export function extractEmailsFromText(text: string): string[] {
  const matches = text.match(EMAIL_REGEX) || [];
  return [...new Set(matches.map(e => e.toLowerCase()))];
}

export async function processImageOcr(
  imageFile: File,
  onProgress?: (progress: number) => void
): Promise<OcrResult> {
  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text' && onProgress) {
        onProgress(Math.round(m.progress * 100));
      }
    },
  });

  try {
    const { data } = await worker.recognize(imageFile);
    const emails = extractEmailsFromText(data.text);
    return { text: data.text, emails, confidence: data.confidence };
  } finally {
    await worker.terminate();
  }
}
