import * as XLSX from 'xlsx';

export interface ExcelRow {
  email: string;
  companyName?: string;
  recipientName?: string;
  [key: string]: string | undefined;
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

function detectEmailColumn(headers: string[]): string | null {
  const candidates = ['email', 'e-mail', 'emailaddress', 'email address', 'mail'];
  return headers.find(h => candidates.includes(h.toLowerCase().replace(/\s/g, ''))) || null;
}

function detectColumn(headers: string[], keywords: string[]): string | null {
  return headers.find(h => keywords.some(k => h.toLowerCase().includes(k))) || null;
}

export async function parseExcelFile(file: File): Promise<{ rows: ExcelRow[]; headers: string[] }> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const raw: Record<string, string>[] = XLSX.utils.sheet_to_json(ws, { defval: '' });

  if (!raw.length) return { rows: [], headers: [] };

  const headers = Object.keys(raw[0]);
  const emailCol = detectEmailColumn(headers);
  const companyCol = detectColumn(headers, ['company', 'organization', 'org']);
  const nameCol = detectColumn(headers, ['name', 'contact', 'person', 'recipient']);

  const rows: ExcelRow[] = raw
    .map(r => ({
      email: emailCol ? String(r[emailCol] || '').trim() : '',
      companyName: companyCol ? String(r[companyCol] || '').trim() : undefined,
      recipientName: nameCol ? String(r[nameCol] || '').trim() : undefined,
    }))
    .filter(r => r.email && EMAIL_REGEX.test(r.email));

  return { rows, headers };
}

export function generateSampleExcel(): void {
  const data = [
    { Email: 'hr@company.com', Company: 'Tech Corp', Name: 'HR Manager' },
    { Email: 'careers@startup.io', Company: 'Startup Inc', Name: 'Recruiter' },
    { Email: 'jobs@enterprise.com', Company: 'Enterprise Ltd', Name: 'Talent Acquisition' },
  ];
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Recipients');
  XLSX.writeFile(wb, 'careermailer-sample.xlsx');
}
