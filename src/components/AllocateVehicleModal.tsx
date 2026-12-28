import { useEffect, useState } from 'react';
import { X, Truck, AlertTriangle, CheckCircle2, MessageSquare } from 'lucide-react';
import { Order, Vehicle } from '../types/blocksync';
import { evaluateCapacityFit, formatNumber, formatTons } from '../utils/calculations';

interface AllocateVehicleModalProps {
  order: Order;
  vehicles: Vehicle[];
  busyVehicleIds: Set<string>;
  onClose: () => void;
  onAssign: (orderId: string, vehicleId: string) => void;
}

export function AllocateVehicleModal({
  order,
  vehicles,
  busyVehicleIds,
  onClose,
  onAssign,
}: AllocateVehicleModalProps) {
  const recommendedCandidate =
    vehicles.find(
      (v) => !busyVehicleIds.has(v.id) && v.maxCapacityTons >= order.estimatedTons,
    ) ??
    vehicles.find((v) => !busyVehicleIds.has(v.id)) ??
    null;

  const [selectedId, setSelectedId] = useState<string>(recommendedCandidate?.id ?? '');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const selectedVehicle = vehicles.find((v) => v.id === selectedId) ?? null;
  const selectedFit = selectedVehicle
    ? evaluateCapacityFit(order.estimatedTons, selectedVehicle.maxCapacityTons)
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="allocate-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden animate-fade-up max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div>
            <p className="font-mono text-xs font-medium text-orange-600 font-tabular">
              {order.id} · {formatTons(order.estimatedTons)} required
            </p>
            <h2
              id="allocate-modal-title"
              className="text-xl font-bold text-slate-900 mt-1"
            >
              Allocate Vehicle &amp; Dispatch
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              {order.customerName} · {order.siteLocation}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
            aria-label="Close allocate vehicle modal"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Summary strip */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          <span>
            Material: <strong className="text-slate-900">{formatNumber(order.quantity)} × {order.blockType}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Recommended: <strong className="text-slate-900">{order.recommendedTruck}</strong>
          </span>
        </div>

        {/* Vehicle options */}
        <div className="p-6 overflow-y-auto space-y-2.5 flex-1">
          <p className="text-xs font-semibold text-slate-500 mb-3">
            Select an available truck from the fleet
          </p>

          {vehicles.map((vehicle) => {
            const isBusy = busyVehicleIds.has(vehicle.id);
            const fit = evaluateCapacityFit(order.estimatedTons, vehicle.maxCapacityTons);
            const isSelected = selectedId === vehicle.id;

            return (
              <button
                key={vehicle.id}
                type="button"
                disabled={isBusy}
                onClick={() => setSelectedId(vehicle.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isBusy
                    ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                    : isSelected
                      ? 'bg-orange-50/70 border-orange-500 ring-1 ring-orange-500 cursor-pointer'
                      : 'bg-white border-slate-200 hover:border-slate-400 cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                    aria-hidden="true"
                  >
                    <Truck className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-semibold text-sm text-slate-900">
                        {vehicle.name} — {vehicle.maxCapacityTons} Tons
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-mono text-xs text-slate-700 font-tabular">
                        {vehicle.plateNumber}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Driver: {vehicle.driverName} · {vehicle.driverPhone} · {vehicle.hubLocation}
                    </p>
                  </div>
                </div>

                <div className="sm:text-right shrink-0">
                  {isBusy ? (
                    <span className="text-xs font-medium text-slate-500">
                      On Active Trip
                    </span>
                  ) : fit.fit === 'overload' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      {fit.label}
                    </span>
                  ) : fit.fit === 'tight' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {fit.label}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {fit.label}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-600 flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            Automated WhatsApp alert will be sent to {order.customerPhone}
          </p>
          <div className="flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedVehicle}
              onClick={() => {
                if (selectedVehicle) {
                  onAssign(order.id, selectedVehicle.id);
                }
              }}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {selectedFit?.fit === 'overload' ? 'Assign Anyway & Notify' : 'Assign & Notify Customer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
