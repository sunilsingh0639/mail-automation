import React, { useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Loader2, CheckCircle, AlertCircle, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { processImageOcr } from '../../services/ocr.service';
import { Button } from '../../components/common/Button';

interface ImageItem {
  id: string;
  file: File;
  preview: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  emails: string[];
  progress: number;
  error?: string;
}

interface OcrUploaderProps {
  onEmailsExtracted: (emails: string[]) => void;
}

export function OcrUploader({ onEmailsExtracted }: OcrUploaderProps) {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const addImages = useCallback((files: File[]) => {
    const valid = files.filter(f => f.type.startsWith('image/'));
    if (!valid.length) { toast.error('Only image files are supported'); return; }
    const newItems: ImageItem[] = valid.map(f => ({
      id: `${Date.now()}-${Math.random()}`,
      file: f,
      preview: URL.createObjectURL(f),
      status: 'pending',
      emails: [],
      progress: 0,
    }));
    setImages(prev => [...prev, ...newItems]);
  }, []);

  const processImage = async (id: string) => {
    setImages(prev => prev.map(img => img.id === id ? { ...img, status: 'processing', progress: 0 } : img));
    const item = images.find(i => i.id === id);
    if (!item) return;
    try {
      const result = await processImageOcr(item.file, (p) => {
        setImages(prev => prev.map(img => img.id === id ? { ...img, progress: p } : img));
      });
      setImages(prev => prev.map(img => img.id === id ? { ...img, status: 'done', emails: result.emails, progress: 100 } : img));
      if (result.emails.length > 0) {
        onEmailsExtracted(result.emails);
        toast.success(`Extracted ${result.emails.length} email(s) from image`);
      } else {
        toast('No email addresses found in this image', { icon: '⚠️' });
      }
    } catch {
      setImages(prev => prev.map(img => img.id === id ? { ...img, status: 'error', error: 'OCR processing failed' } : img));
      toast.error('Failed to process image');
    }
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const item = prev.find(i => i.id === id);
      if (item) URL.revokeObjectURL(item.preview);
      return prev.filter(i => i.id !== id);
    });
  };

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const files = Array.from(e.clipboardData.files).filter(f => f.type.startsWith('image/'));
    if (files.length) addImages(files);
  }, [addImages]);

  return (
    <div className="space-y-4" onPaste={handlePaste}>
      <div
        className={`border-2 border-dashed rounded-2xl p-4 text-center transition-colors cursor-pointer sm:p-8 ${dragging ? 'border-[#2878ED] bg-[#2878ED]/5' : 'border-[rgba(148,163,184,0.25)] hover:border-[#2878ED]/50'}`}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); addImages(Array.from(e.dataTransfer.files)); }}
        onClick={() => fileRef.current?.click()}
      >
        <ImageIcon size={32} className="mx-auto mb-3 text-[#2878ED]" />
        <p className="break-words text-[#F1F5FF] font-medium mb-1">Drop recruitment images here</p>
        <p className="text-sm text-[#A5B3CC]">JPG, PNG, WEBP · Paste screenshots · Multiple files</p>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden"
          onChange={e => { addImages(Array.from(e.target.files || [])); e.target.value = ''; }} />
      </div>

      <AnimatePresence>
        {images.map(img => (
          <motion.div
            key={img.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex items-start gap-3 p-3 bg-[#0B1529] rounded-xl border border-[rgba(148,163,184,0.1)]"
          >
            <img src={img.preview} alt="" className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#F1F5FF] truncate">{img.file.name}</p>
              {img.status === 'processing' && (
                <div className="mt-2">
                  <div className="flex items-center gap-2 text-xs text-[#A5B3CC] mb-1">
                    <Loader2 size={12} className="animate-spin" /> Processing... {img.progress}%
                  </div>
                  <div className="h-1.5 bg-[#13223D] rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#2878ED] to-[#10B9D4] transition-all" style={{ width: `${img.progress}%` }} />
                  </div>
                </div>
              )}
              {img.status === 'done' && (
                <div className="flex items-center gap-1.5 mt-1 text-xs text-[#22C55E]">
                  <CheckCircle size={12} /> {img.emails.length} email(s) found
                </div>
              )}
              {img.status === 'error' && (
                <div className="flex items-center gap-1.5 mt-1 text-xs text-[#EF4444]">
                  <AlertCircle size={12} /> {img.error}
                </div>
              )}
              {img.emails.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {img.emails.map(e => (
                    <span key={e} className="text-xs bg-[#2878ED]/10 text-[#2878ED] px-2 py-0.5 rounded-full">{e}</span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-2 flex-shrink-0">
              {img.status === 'pending' && (
                <Button size="sm" onClick={() => processImage(img.id)}>Extract</Button>
              )}
              <button onClick={() => removeImage(img.id)} aria-label={`Remove ${img.file.name}`} className="flex h-11 w-11 items-center justify-center text-[#A5B3CC] hover:text-[#EF4444] transition-colors">
                <X size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
