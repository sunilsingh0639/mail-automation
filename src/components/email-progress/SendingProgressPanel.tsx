import React from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, X, CheckCircle, XCircle, Clock, Loader2 } from 'lucide-react';
import { Button } from '../common/Button';
import type { SendingProgress } from '../../types';

interface SendingProgressPanelProps {
  progress: SendingProgress;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
}

export function SendingProgressPanel({ progress, onPause, onResume, onCancel }: SendingProgressPanelProps) {
  const isActive = progress.status === 'running';
  const isPaused = progress.status === 'paused';
  const isDone = progress.status === 'completed' || progress.status === 'cancelled';

  return (
    <div className="min-w-0 bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-2xl p-3 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-[#F1F5FF]">Sending Progress</h3>
        <div className="flex items-center gap-1.5">
          {isActive && <div className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />}
          {isPaused && <div className="w-2 h-2 rounded-full bg-[#F59E0B]" />}
          <span className="text-xs text-[#A5B3CC] capitalize">{progress.status}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-[#A5B3CC] mb-1.5">
          <span>{progress.percentage}% complete</span>
          <span>{progress.sent + progress.failed} / {progress.total}</span>
        </div>
        <div className="h-2.5 bg-[#0B1529] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#2878ED] to-[#10B9D4] rounded-full"
            animate={{ width: `${progress.percentage}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        <div className="text-center p-2 bg-[#0B1529] rounded-xl">
          <p className="text-lg font-bold text-[#F1F5FF]">{progress.total}</p>
          <p className="text-xs text-[#A5B3CC]">Total</p>
        </div>
        <div className="text-center p-2 bg-[#22C55E]/10 rounded-xl">
          <p className="text-lg font-bold text-[#22C55E] flex items-center justify-center gap-1">
            <CheckCircle size={16} />{progress.sent}
          </p>
          <p className="text-xs text-[#A5B3CC]">Sent</p>
        </div>
        <div className="text-center p-2 bg-[#EF4444]/10 rounded-xl">
          <p className="text-lg font-bold text-[#EF4444] flex items-center justify-center gap-1">
            <XCircle size={16} />{progress.failed}
          </p>
          <p className="text-xs text-[#A5B3CC]">Failed</p>
        </div>
        <div className="text-center p-2 bg-[#F59E0B]/10 rounded-xl">
          <p className="text-lg font-bold text-[#F59E0B] flex items-center justify-center gap-1">
            <Clock size={16} />{progress.remaining}
          </p>
          <p className="text-xs text-[#A5B3CC]">Remaining</p>
        </div>
      </div>

      {/* Current */}
      {progress.current && (isActive || isPaused) && (
        <div className="flex min-w-0 items-start gap-2 text-sm text-[#A5B3CC]">
          <Loader2 size={14} className={`mt-0.5 flex-shrink-0 ${isActive ? 'animate-spin text-[#2878ED]' : 'text-[#F59E0B]'}`} />
          <span className="min-w-0 break-all">{isActive ? 'Sending to:' : 'Paused at:'} <strong className="text-[#F1F5FF]">{progress.current}</strong></span>
        </div>
      )}

      {/* Controls */}
      {!isDone && (
        <div className="flex flex-wrap gap-2 [&>button]:min-h-11">
          {isActive && <Button variant="secondary" size="sm" icon={<Pause size={14} />} onClick={onPause}>Pause</Button>}
          {isPaused && <Button size="sm" icon={<Play size={14} />} onClick={onResume}>Resume</Button>}
          <Button variant="danger" size="sm" icon={<X size={14} />} onClick={onCancel}>Cancel Remaining</Button>
        </div>
      )}

      {isDone && (
        <div className={`p-3 rounded-xl text-sm ${progress.status === 'completed' ? 'bg-[#22C55E]/10 text-[#22C55E]' : 'bg-[#F59E0B]/10 text-[#F59E0B]'}`}>
          {progress.status === 'completed'
            ? `✓ Completed: ${progress.sent} sent, ${progress.failed} failed`
            : `⚠ Cancelled: ${progress.sent} sent before cancellation`}
        </div>
      )}
    </div>
  );
}
