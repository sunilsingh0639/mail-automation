import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Download, Trash2, Eye, RefreshCw, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { resumeService } from '../../services/resume.service';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import type { Resume } from '../../types';

const ALLOWED_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const MAX_SIZE = 10 * 1024 * 1024;

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumeManagement() {
  const [resume, setResume] = useState<Resume | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    resumeService.list().then(response => {
      const r = response.data?.find((item: any) => item.isDefault) || response.data?.[0];
      setResume(r ? {
        id: r.id, fileName: r.originalFileName, fileType: r.contentType, fileSize: r.fileSize,
        fileBlob: new Blob(), version: r.version, isActive: r.isActive,
        uploadedAt: new Date(r.uploadedAt), updatedAt: new Date(r.updatedDate),
      } : null);
    }).catch(() => setResume(null));
  }, []);

  useEffect(() => {
    if (resume?.id && resume.fileType === 'application/pdf') {
      setPreviewUrl(resumeService.downloadUrl(resume.id));
    } else {
      setPreviewUrl(null);
    }
  }, [resume]);

  const handleFile = async (file: File) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Only PDF, DOC, and DOCX files are allowed');
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error('File size must be under 10 MB');
      return;
    }
    setUploading(true);
    try {
      const response = resume?.id
        ? await resumeService.replace(resume.id, file)
        : await resumeService.upload(file);
      const r = response.data;
      setResume({
        id: r.id, fileName: r.originalFileName, fileType: r.contentType, fileSize: r.fileSize,
        fileBlob: file, version: r.version, isActive: r.isActive,
        uploadedAt: new Date(r.uploadedAt), updatedAt: new Date(r.updatedDate),
      });
      toast.success('Resume uploaded successfully!');
    } catch {
      toast.error('Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDelete = async () => {
    if (!resume?.id) return;
    await resumeService.delete(resume.id);
    setResume(null);
    setConfirmDelete(false);
    toast.success('Resume deleted');
  };

  const handleDownload = () => {
    if (!resume?.id) return;
    const url = resumeService.downloadUrl(resume.id);
    const a = document.createElement('a');
    a.href = url;
    a.download = resume.fileName;
    a.click();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-xl font-bold text-[#F1F5FF]" style={{ fontFamily: 'Manrope, sans-serif' }}>Resume Management</h2>

      {/* Upload Area */}
      <Card
        className={`border-2 border-dashed transition-colors ${dragging ? 'border-[#2878ED] bg-[#2878ED]/5' : 'border-[rgba(148,163,184,0.25)]'}`}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <div className="p-10 text-center">
          <motion.div
            animate={{ scale: dragging ? 1.05 : 1 }}
            className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#2878ED]/20 to-[#10B9D4]/20 flex items-center justify-center border border-[#2878ED]/20"
          >
            <Upload size={28} className="text-[#2878ED]" />
          </motion.div>
          <p className="text-[#F1F5FF] font-medium mb-1">
            {resume ? 'Drop to replace resume' : 'Drop your resume here'}
          </p>
          <p className="text-sm text-[#A5B3CC] mb-4">PDF, DOC, DOCX · Max 10 MB</p>
          <Button
            loading={uploading}
            icon={<Upload size={16} />}
            onClick={() => fileRef.current?.click()}
          >
            {resume ? 'Replace Resume' : 'Choose File'}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }}
          />
        </div>
      </Card>

      {/* Current Resume */}
      {resume ? (
        <Card className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-[#2878ED]/10 rounded-xl">
                <FileText size={24} className="text-[#2878ED]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-[#F1F5FF]">{resume.fileName}</p>
                  <span className="flex items-center gap-1 text-xs text-[#22C55E]">
                    <CheckCircle size={12} /> Active
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 mt-1 text-xs text-[#A5B3CC]">
                  <span>{formatSize(resume.fileSize)}</span>
                  <span>·</span>
                  <span>{resume.fileType.split('/')[1].toUpperCase()}</span>
                  <span>·</span>
                  <span>Version {resume.version}</span>
                  <span>·</span>
                  <span>Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              {resume.fileType === 'application/pdf' && (
                <Button variant="secondary" size="sm" icon={<Eye size={14} />} onClick={() => window.open(previewUrl!, '_blank')}>Preview</Button>
              )}
              <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={handleDownload}>Download</Button>
              <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => fileRef.current?.click()}>Replace</Button>
              <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setConfirmDelete(true)}>Delete</Button>
            </div>
          </div>

          {previewUrl && (
            <div className="mt-4 rounded-xl overflow-hidden border border-[rgba(148,163,184,0.18)]">
              <iframe src={previewUrl} className="w-full h-[500px]" title="Resume Preview" />
            </div>
          )}
        </Card>
      ) : (
        <Card>
          <EmptyState
            icon={<FileText size={28} className="text-[#2878ED]" />}
            title="No Resume Uploaded"
            description="Upload your resume to start sending job applications. Supported formats: PDF, DOC, DOCX."
          />
        </Card>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Resume"
        message="Are you sure you want to delete this resume? You won't be able to send emails without an active resume."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
