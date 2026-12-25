import React, { useRef, useState } from 'react';
import { FileSpreadsheet, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { parseExcelFile, generateSampleExcel } from '../../services/excel.service';
import { Button } from '../../components/common/Button';

interface ExcelUploaderProps {
  onEmailsExtracted: (emails: Array<{ email: string; companyName?: string; recipientName?: string }>) => void;
}

export function ExcelUploader({ onEmailsExtracted }: ExcelUploaderProps) {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<Array<{ email: string; companyName?: string; recipientName?: string }>>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['xls', 'xlsx', 'csv'].includes(ext || '')) {
      toast.error('Only XLS, XLSX, and CSV files are supported');
      return;
    }
    setLoading(true);
    try {
      const { rows } = await parseExcelFile(file);
      if (!rows.length) { toast.error('No valid email addresses found in file'); return; }
      setPreview(rows);
      onEmailsExtracted(rows);
      toast.success(`Imported ${rows.length} email address(es)`);
    } catch {
      toast.error('Failed to parse file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div
        className={`border-2 border-dashed rounded-2xl p-4 text-center transition-colors cursor-pointer sm:p-8 ${dragging ? 'border-[#2878ED] bg-[#2878ED]/5' : 'border-[rgba(148,163,184,0.25)] hover:border-[#2878ED]/50'}`}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
        onClick={() => fileRef.current?.click()}
      >
        <FileSpreadsheet size={32} className="mx-auto mb-3 text-[#22C55E]" />
        <p className="break-words text-[#F1F5FF] font-medium mb-1">Drop Excel or CSV file here</p>
        <p className="text-sm text-[#A5B3CC]">XLS, XLSX, CSV · Auto-detects email column</p>
        <input ref={fileRef} type="file" accept=".xls,.xlsx,.csv" className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }} />
      </div>

      <div className="flex justify-center sm:justify-end">
        <Button variant="ghost" size="sm" icon={<Download size={14} />} onClick={generateSampleExcel}>
          Download Sample Template
        </Button>
      </div>

      {loading && (
        <div className="text-center py-4 text-[#A5B3CC] text-sm">Parsing file...</div>
      )}

      {preview.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[rgba(148,163,184,0.18)]">
          <table className="w-full text-sm">
            <thead className="bg-[#0B1529]">
              <tr>
                {['Email', 'Company', 'Name'].map(h => (
                  <th key={h} className="text-left py-2 px-3 text-xs font-medium text-[#A5B3CC]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.slice(0, 5).map((row, i) => (
                <tr key={i} className="border-t border-[rgba(148,163,184,0.05)]">
                  <td className="py-2 px-3 text-[#F1F5FF]">{row.email}</td>
                  <td className="py-2 px-3 text-[#A5B3CC]">{row.companyName || '—'}</td>
                  <td className="py-2 px-3 text-[#A5B3CC]">{row.recipientName || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {preview.length > 5 && (
            <p className="text-xs text-[#A5B3CC] p-3 border-t border-[rgba(148,163,184,0.05)]">
              +{preview.length - 5} more rows
            </p>
          )}
        </div>
      )}
    </div>
  );
}
