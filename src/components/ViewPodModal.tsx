import { useEffect } from 'react';
import { X, CheckCircle2, AlertTriangle, FileImage, UserCheck, Calendar } from 'lucide-react';
import { Order, Vehicle } from '../types/blocksync';
import { formatNumber, formatTons } from '../utils/calculations';

interface ViewPodModalProps {
  order: Order;
  vehicle: Vehicle | null;
  onClose: () => void;
}

export function ViewPodModal({ order, vehicle, onClose }: ViewPodModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const pod = order.pod;
  if (!pod) return null;

  const formattedTime = new Date(pod.completedAt).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-pod-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden animate-fade-up max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>POD Verified</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="font-mono text-slate-600 font-tabular">{order.id}</span>
            </div>
            <h2 id="view-pod-title" className="text-xl font-bold text-slate-900 mt-1">
              Proof of Delivery Record
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
            aria-label="Close proof of delivery record"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* Unloading photo */}
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
              <FileImage className="w-4 h-4" aria-hidden="true" />
              Unloading Photo ({pod.photoLabel})
            </p>
            <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3]">
              <img
                src={pod.photoUrl}
                alt={`Unloading proof for ${order.id} at ${order.siteLocation}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Delivery details grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-slate-100 text-sm">
            <div>
              <p className="text-xs text-slate-500">Customer &amp; Site</p>
              <p className="font-semibold text-slate-900 mt-0.5">{order.customerName}</p>
              <p className="text-xs text-slate-600">{order.siteLocation}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Assigned Vehicle</p>
              <p className="font-semibold text-slate-900 mt-0.5">
                {vehicle ? vehicle.name : 'Unassigned'}
              </p>
              <p className="text-xs font-mono text-slate-600 font-tabular">
                {vehicle ? `${vehicle.plateNumber} · ${vehicle.driverName}` : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Delivered Material</p>
              <p className="font-semibold text-slate-900 mt-0.5 font-tabular">
                {formatNumber(order.quantity)} × {order.blockType}
              </p>
              <p className="text-xs text-slate-600 font-mono font-tabular">
                {formatTons(order.estimatedTons)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Damage Count</p>
              <p
                className={`font-semibold mt-0.5 flex items-center gap-1.5 font-tabular ${
                  pod.damagedCount > 0 ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                {pod.damagedCount > 0 ? (
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                )}
                {pod.damagedCount} {pod.damagedCount === 1 ? 'block' : 'blocks'} reported
              </p>
            </div>
          </div>

          {/* Signature & Timestamp */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                <UserCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                Signed by {pod.receivedBy}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono font-tabular">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {formattedTime}
              </span>
            </div>
            {pod.signatureDataUrl ? (
              <div className="bg-white border border-slate-200 rounded-md p-2 h-24 flex items-center justify-center">
                <img
                  src={pod.signatureDataUrl}
                  alt={`Signature of ${pod.receivedBy}`}
                  className="max-h-20 object-contain"
                />
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-md px-4 py-3 flex items-center justify-between">
                <span className="font-serif italic text-lg text-slate-800">
                  {pod.receivedBy}
                </span>
                <span className="text-xs font-medium text-emerald-700">
                  Confirmed digitally
                </span>
              </div>
            )}
            {pod.notes && (
              <p className="text-xs text-slate-600">
                <strong className="text-slate-800">Notes:</strong> {pod.notes}
              </p>
            )}
          </div>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
