import { useEffect } from 'react';
import { X, CheckCheck, MessageSquare } from 'lucide-react';
import { WhatsAppAlert } from '../types/blocksync';

interface WhatsAppPreviewModalProps {
  alert: WhatsAppAlert;
  onClose: () => void;
}

export function WhatsAppPreviewModal({ alert, onClose }: WhatsAppPreviewModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const timeStr = new Date(alert.sentAt).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-emerald-700 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="wa-modal-title" className="text-base font-semibold truncate">
                WhatsApp Dispatch Alert
              </h2>
              <p className="text-xs text-emerald-100 truncate">
                To: {alert.recipientName} · {alert.recipientPhone}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-emerald-100 hover:text-white rounded-md cursor-pointer"
            aria-label="Close WhatsApp preview"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-slate-100 p-5">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl rounded-tr-xs p-4 text-sm text-slate-900 leading-relaxed whitespace-pre-line shadow-xs">
            {alert.message}
            <div className="mt-2.5 flex items-center justify-end gap-1 text-xs text-slate-500 font-mono font-tabular">
              <span>{timeStr}</span>
              <CheckCheck className="w-4 h-4 text-sky-600" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4 text-center">
            Simulated automated dispatch notification sent from BlockSync
          </p>
        </div>

        <div className="px-5 py-3.5 bg-white border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
