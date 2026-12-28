import {
  MapPin,
  Phone,
  Navigation,
  CheckCircle2,
  Truck,
  Package,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { Order, OrderStatus, Vehicle } from '../types/blocksync';
import { formatNumber, formatTons } from '../utils/calculations';

interface DriverMobileViewProps {
  orders: Order[];
  vehicles: Vehicle[];
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
  onOpenMaps: (order: Order, vehicle: Vehicle) => void;
  onOpenCall: (order: Order) => void;
  onOpenPod: (order: Order) => void;
  onJumpToTransport: () => void;
}

export function DriverMobileView({
  orders,
  vehicles,
  selectedOrderId,
  onSelectOrder,
  onOpenMaps,
  onOpenCall,
  onOpenPod,
  onJumpToTransport,
}: DriverMobileViewProps) {
  const vehicleById = new Map(vehicles.map((v) => [v.id, v]));
  const activeTrips = orders.filter((o) => o.status === OrderStatus.InTransit);

  const currentTrip =
    activeTrips.find((o) => o.id === selectedOrderId) ?? activeTrips[0] ?? null;

  const currentVehicle = currentTrip?.assignedVehicleId
    ? vehicleById.get(currentTrip.assignedVehicleId) ?? null
    : null;

  if (!currentTrip || !currentVehicle) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4 animate-fade-up">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 mx-auto flex items-center justify-center">
          <Truck className="w-8 h-8 text-slate-500" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">No Active Trips Assigned</h1>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          All dispatched loads have been delivered. Allocate a truck from the Transport Board to start a new driver trip.
        </p>
        <button
          type="button"
          onClick={onJumpToTransport}
          className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
        >
          <span>Go to Transport Board</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <p className="text-sm font-medium text-orange-600">Driver Mobile View</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">
          Active Trip
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Touch-ready delivery screen for drivers on the road with instant Proof of Delivery capture.
        </p>
      </div>

      {/* Responsive Grid: mobile puts Active Trip first; desktop shows Trip Queue beside Active Trip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left on desktop: Active Trip selector */}
        <aside className="lg:col-span-5 order-2 lg:order-1 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Active Dispatches ({activeTrips.length})
            </h2>
            <span className="text-xs text-slate-500">Tap to switch driver</span>
          </div>

          <div className="space-y-2.5">
            {activeTrips.map((trip) => {
              const veh = trip.assignedVehicleId
                ? vehicleById.get(trip.assignedVehicleId) ?? null
                : null;
              const isSelected = trip.id === currentTrip.id;

              return (
                <button
                  key={trip.id}
                  type="button"
                  onClick={() => onSelectOrder(trip.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-mono font-semibold font-tabular ${
                        isSelected ? 'text-orange-400' : 'text-orange-600'
                      }`}
                    >
                      {trip.id}
                    </span>
                    <span
                      className={`font-mono font-tabular ${
                        isSelected ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {veh?.plateNumber}
                    </span>
                  </div>
                  <p className="text-base font-bold mt-1">{trip.customerName}</p>
                  <p
                    className={`text-xs mt-0.5 truncate ${
                      isSelected ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {trip.siteLocation}
                  </p>
                  <p
                    className={`text-xs mt-2 font-tabular ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {veh?.driverName} · {formatNumber(trip.quantity)} units · {formatTons(trip.estimatedTons)}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right on desktop / Primary on mobile: Mobile App Trip Screen */}
        <section
          aria-label="Current Active Delivery"
          className="lg:col-span-7 order-1 lg:order-2"
        >
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Dark driver header banner */}
            <div className="bg-slate-900 text-white px-5 sm:px-6 py-4 sm:py-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-orange-400 font-semibold">
                  On Road · {currentTrip.id}
                </p>
                <h2 className="font-mono text-xl sm:text-2xl font-bold tracking-tight mt-0.5 font-tabular truncate">
                  {currentVehicle.plateNumber}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5 truncate">
                  {currentVehicle.name} · {currentVehicle.driverName}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[11px] text-slate-400 flex items-center justify-end gap-1">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  ETA
                </p>
                <p className="font-mono text-xl sm:text-2xl font-bold text-white font-tabular mt-0.5">
                  {currentTrip.etaMinutes}m
                </p>
                <p className="text-[11px] text-slate-300 font-mono font-tabular">
                  {currentTrip.distanceKm} km
                </p>
              </div>
            </div>

            {/* Trip details */}
            <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
              {/* Drop Address */}
              <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
                <span className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Drop Site Address</p>
                  <p className="text-base sm:text-lg font-bold text-slate-900 mt-0.5 leading-snug">
                    {currentTrip.siteLocation}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    {currentTrip.customerName}
                  </p>
                </div>
              </div>

              {/* Contact & Cargo Grid (2-col even on mobile for compact visibility) */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 sm:p-4 min-w-0">
                  <p className="text-[11px] sm:text-xs font-medium text-slate-500">Customer Contact</p>
                  <p className="text-sm sm:text-base font-bold text-slate-900 mt-1 truncate">
                    {currentTrip.siteEngineerName}
                  </p>
                  <p className="font-mono text-[11px] sm:text-sm text-slate-700 font-tabular mt-0.5 truncate">
                    {currentTrip.customerPhone}
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 sm:p-4 min-w-0">
                  <p className="text-[11px] sm:text-xs font-medium text-slate-500 flex items-center gap-1">
                    <Package className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">Block Count</span>
                  </p>
                  <p className="font-mono text-base sm:text-xl font-bold text-slate-900 font-tabular mt-1">
                    {formatNumber(currentTrip.quantity)}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 font-tabular truncate">
                    {currentTrip.blockType} · {formatTons(currentTrip.estimatedTons)}
                  </p>
                </div>
              </div>

              {/* 3 Big Touch Action Buttons */}
              <div className="space-y-2.5 sm:space-y-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenMaps(currentTrip, currentVehicle)}
                  className="w-full min-h-[52px] sm:min-h-[56px] px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Navigation className="w-5 h-5 text-orange-400 shrink-0" aria-hidden="true" />
                  <span>Open Google Maps Navigation</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenCall(currentTrip)}
                  className="w-full min-h-[52px] sm:min-h-[56px] px-4 py-3 bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-300 text-sm sm:text-base font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Phone className="w-5 h-5 text-slate-700 shrink-0" aria-hidden="true" />
                  <span>Call Site Engineer</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenPod(currentTrip)}
                  className="w-full min-h-[56px] sm:min-h-[60px] px-4 py-3.5 bg-orange-500 hover:bg-orange-600 text-white text-sm sm:text-base font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Complete Delivery (Proof of Delivery)</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
