import { useState } from 'react';
import {
  Search,
  Truck,
  MapPin,
  MessageSquare,
  CheckCircle2,
  ArrowUpRight,
  Package,
} from 'lucide-react';
import { Order, OrderStatus, Vehicle, WhatsAppAlert } from '../types/blocksync';
import { formatNumber, formatTons } from '../utils/calculations';

interface TransportBoardViewProps {
  orders: Order[];
  vehicles: Vehicle[];
  onOpenAllocateModal: (order: Order) => void;
  onPreviewWhatsApp: (alert: WhatsAppAlert) => void;
  onViewPod: (order: Order) => void;
  onOpenDriverTrip: (orderId: string) => void;
}

export function TransportBoardView({
  orders,
  vehicles,
  onOpenAllocateModal,
  onPreviewWhatsApp,
  onViewPod,
  onOpenDriverTrip,
}: TransportBoardViewProps) {
  const [search, setSearch] = useState('');

  const vehicleById = new Map(vehicles.map((v) => [v.id, v]));

  const filtered = orders.filter((order) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const veh = order.assignedVehicleId ? vehicleById.get(order.assignedVehicleId) : null;
    return (
      order.id.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      order.siteLocation.toLowerCase().includes(q) ||
      order.blockType.toLowerCase().includes(q) ||
      (veh?.plateNumber.toLowerCase().includes(q) ?? false) ||
      (veh?.driverName.toLowerCase().includes(q) ?? false)
    );
  });

  const pending = filtered.filter((o) => o.status === OrderStatus.Pending);
  const inTransit = filtered.filter((o) => o.status === OrderStatus.InTransit);
  const delivered = filtered.filter((o) => o.status === OrderStatus.Delivered);

  const columns: Array<{
    key: OrderStatus;
    title: string;
    subtitle: string;
    items: Order[];
    accentClass: string;
  }> = [
    {
      key: OrderStatus.Pending,
      title: 'Pending Dispatch',
      subtitle: 'Awaiting vehicle assignment',
      items: pending,
      accentClass: 'text-slate-900',
    },
    {
      key: OrderStatus.InTransit,
      title: 'Vehicle Assigned / In Transit',
      subtitle: 'Live trips heading to site',
      items: inTransit,
      accentClass: 'text-orange-600',
    },
    {
      key: OrderStatus.Delivered,
      title: 'Delivered',
      subtitle: 'Proof of Delivery verified',
      items: delivered,
      accentClass: 'text-emerald-700',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header + Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-sm font-medium text-orange-600">Transport Department</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1 text-balance">
            Live Dispatch Board
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Assign fleet trucks to pending orders and dispatch automated customer WhatsApp alerts.
          </p>
        </div>

        <div className="relative w-full md:w-80 shrink-0">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="transport-search" className="sr-only">
            Search orders, customers, sites, or vehicle numbers
          </label>
          <input
            id="transport-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, customer, site, or TN plate..."
            className="w-full min-h-[42px] pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none"
          />
        </div>
      </div>

      {/* 3-Column Kanban Workflow Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {columns.map((col) => (
          <section
            key={col.key}
            aria-label={col.title}
            data-testid={`kanban-col-${col.key}`}
            className="bg-slate-100/80 border border-slate-200 rounded-xl p-4 space-y-3"
          >
            {/* Column Header */}
            <div className="flex items-baseline justify-between gap-2 px-1 pb-2 border-b border-slate-200/80">
              <div>
                <h2 className={`text-base font-bold ${col.accentClass}`}>{col.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{col.subtitle}</p>
              </div>
              <span className="font-mono text-lg font-bold text-slate-900 font-tabular">
                {col.items.length}
              </span>
            </div>

            {/* Cards */}
            {col.items.length === 0 ? (
              <div className="bg-white/70 border border-dashed border-slate-300 rounded-lg p-6 text-center text-sm text-slate-500">
                No orders in this stage.
              </div>
            ) : (
              <div className="space-y-3">
                {col.items.map((order) => {
                  const vehicle = order.assignedVehicleId
                    ? vehicleById.get(order.assignedVehicleId) ?? null
                    : null;

                  return (
                    <article
                      key={order.id}
                      data-testid={`order-card-${order.id}`}
                      className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 hover:border-slate-300 transition-colors"
                    >
                      {/* Top line: Order ID · Tonnage */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-900 font-tabular">
                          {order.id}
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-700 font-tabular">
                          {formatTons(order.estimatedTons)}
                        </span>
                      </div>

                      {/* Customer & Site */}
                      <div>
                        <h3 className="text-base font-bold text-slate-900 leading-snug">
                          {order.customerName}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{order.siteLocation}</span>
                        </p>
                      </div>

                      {/* Material summary */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-700">
                        <span className="inline-flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          {order.blockType}
                        </span>
                        <span className="font-mono font-semibold text-slate-900 font-tabular">
                          {formatNumber(order.quantity)} units
                        </span>
                      </div>

                      {/* Stage-specific footer */}
                      {col.key === OrderStatus.Pending && (
                        <div className="pt-2 space-y-2.5">
                          <p className="text-xs text-slate-500">
                            Suggested: <strong className="text-slate-700">{order.recommendedTruck}</strong>
                          </p>
                          <button
                            type="button"
                            onClick={() => onOpenAllocateModal(order)}
                            className="w-full min-h-[42px] px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Truck className="w-4 h-4" aria-hidden="true" />
                            <span>Allocate Vehicle</span>
                          </button>
                        </div>
                      )}

                      {col.key === OrderStatus.InTransit && vehicle && (
                        <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
                          <div className="bg-slate-50 rounded-lg px-3 py-2 text-xs space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-900">{vehicle.name}</span>
                              <span className="font-mono font-semibold text-orange-600 font-tabular">
                                {vehicle.plateNumber}
                              </span>
                            </div>
                            <p className="text-slate-600">
                              {vehicle.driverName} · {vehicle.driverPhone}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            {order.whatsappAlert && (
                              <button
                                type="button"
                                onClick={() => onPreviewWhatsApp(order.whatsappAlert!)}
                                className="min-h-[38px] px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg inline-flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>Alert Sent</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onOpenDriverTrip(order.id)}
                              className={`min-h-[38px] px-2.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center justify-center gap-1 cursor-pointer ${
                                order.whatsappAlert ? '' : 'col-span-2'
                              }`}
                            >
                              <span>Driver View</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}

                      {col.key === OrderStatus.Delivered && (
                        <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              POD Verified
                            </span>
                            {vehicle && (
                              <span className="font-mono text-slate-600 font-tabular">
                                {vehicle.plateNumber}
                              </span>
                            )}
                          </div>
                          {order.pod && (
                            <button
                              type="button"
                              onClick={() => onViewPod(order)}
                              className="w-full min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
                            >
                              View Proof of Delivery
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
