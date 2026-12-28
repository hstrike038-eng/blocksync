import {
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  Truck,
  Package,
  Clock,
  IndianRupee,
} from 'lucide-react';
import { Order, OrderStatus, Vehicle } from '../types/blocksync';
import {
  calculateOwnerKpis,
  formatInr,
  formatNumber,
  formatTons,
} from '../utils/calculations';

interface OwnerDashboardViewProps {
  orders: Order[];
  vehicles: Vehicle[];
  onViewPod: (order: Order) => void;
}

export function OwnerDashboardView({
  orders,
  vehicles,
  onViewPod,
}: OwnerDashboardViewProps) {
  const kpis = calculateOwnerKpis(orders);
  const vehicleById = new Map(vehicles.map((v) => [v.id, v]));

  const deliveredOrders = [...orders]
    .filter((o) => o.status === OrderStatus.Delivered)
    .sort((a, b) => {
      const tA = a.deliveredAt ? new Date(a.deliveredAt).getTime() : 0;
      const tB = b.deliveredAt ? new Date(b.deliveredAt).getTime() : 0;
      return tB - tA;
    });

  const busyVehicleIds = new Set(
    orders
      .filter((o) => o.status === OrderStatus.InTransit && o.assignedVehicleId)
      .map((o) => o.assignedVehicleId as string),
  );

  const totalMixTons = kpis.materialBreakdown.reduce((sum, item) => sum + item.tons, 0);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <p className="text-sm font-medium text-orange-600">Dealer Owner Dashboard</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1 text-balance">
          Business Overview
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Live snapshot of daily dispatch volume, fleet utilization, revenue, and verified proofs of delivery.
        </p>
      </div>

      {/* 4 Top KPI Cards */}
      <section
        aria-label="Key Performance Indicators"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Total Blocks Dispatched Today</span>
            <Package className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <p
            data-testid="kpi-blocks-dispatched"
            className="font-mono text-3xl font-bold text-slate-900 font-tabular mt-2"
          >
            {formatNumber(kpis.totalBlocksDispatchedToday)}
          </p>
          <p className="text-xs text-slate-500 mt-1 font-tabular">
            {kpis.deliveredOrders} delivered · {kpis.activeTrucksOnRoad} in transit
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Active Trucks on Road</span>
            <Truck className="w-4 h-4 text-orange-500" aria-hidden="true" />
          </div>
          <p
            data-testid="kpi-active-trucks"
            className="font-mono text-3xl font-bold text-slate-900 font-tabular mt-2"
          >
            {kpis.activeTrucksOnRoad}
            <span className="text-lg font-medium text-slate-400"> / {vehicles.length}</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {vehicles.length - kpis.activeTrucksOnRoad} trucks standing by at yard
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Pending Orders</span>
            <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <p
            data-testid="kpi-pending-orders"
            className="font-mono text-3xl font-bold text-slate-900 font-tabular mt-2"
          >
            {kpis.pendingOrders}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Waiting for transport allocation
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-xs font-medium">Estimated Daily Revenue</span>
            <IndianRupee className="w-4 h-4 text-orange-400" aria-hidden="true" />
          </div>
          <p
            data-testid="kpi-daily-revenue"
            className="font-mono text-3xl font-bold text-orange-400 font-tabular mt-2"
          >
            {formatInr(kpis.estimatedDailyRevenueInr)}
          </p>
          <p className="text-xs text-slate-400 mt-1 font-tabular">
            Dispatched + delivered loads today
          </p>
        </div>
      </section>

      {/* Secondary Row: Material Mix + Fleet Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Material Mix */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Dispatched Material Mix</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Share of total tonnage moved today by block type
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-slate-900 font-tabular">
              {formatTons(totalMixTons)} total
            </span>
          </div>

          <div className="space-y-3.5">
            {kpis.materialBreakdown.map((item) => (
              <div key={item.type} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-semibold text-slate-900">{item.type}</span>
                  <span className="font-mono text-xs text-slate-600 font-tabular">
                    {formatNumber(item.quantity)} units · {formatTons(item.tons)} ·{' '}
                    <strong className="text-slate-900">{formatInr(item.revenueInr)}</strong>
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.type.startsWith('AAC')
                        ? 'bg-orange-500'
                        : item.type.startsWith('Solid')
                          ? 'bg-slate-800'
                          : 'bg-slate-500'
                    }`}
                    style={{ width: `${item.sharePercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>Damaged blocks reported in PODs today</span>
            <span
              className={`font-mono font-semibold font-tabular ${
                kpis.totalDamagedBlocks > 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {kpis.totalDamagedBlocks} units
            </span>
          </div>
        </section>

        {/* Fleet Roster */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-bold text-slate-900">Fleet Availability</h2>
            <span className="text-xs text-slate-500">{vehicles.length} vehicles</span>
          </div>

          <div className="divide-y divide-slate-100">
            {vehicles.map((vehicle) => {
              const isBusy = busyVehicleIds.has(vehicle.id);
              return (
                <div
                  key={vehicle.id}
                  className="py-1.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {vehicle.name}
                      <span aria-hidden="true" className="text-slate-300 mx-1.5">·</span>
                      <span className="font-mono text-xs font-normal text-slate-600 font-tabular">
                        {vehicle.plateNumber}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {vehicle.driverName} · {vehicle.maxCapacityTons} T max
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold shrink-0 whitespace-nowrap ${
                      isBusy ? 'text-orange-600' : 'text-emerald-700'
                    }`}
                  >
                    {isBusy ? 'On Road' : 'Available'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Deliveries Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Deliveries</h2>
            <p className="text-xs text-slate-500">
              Completed orders verified with unloading photo and site engineer signature
            </p>
          </div>
          <span className="text-xs font-mono text-slate-600 font-tabular">
            {deliveredOrders.length} completed
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          {deliveredOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No deliveries have been completed yet today.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Assigned Truck</th>
                  <th className="py-3 px-4">Delivery Timestamp</th>
                  <th className="py-3 px-4">Condition</th>
                  <th className="py-3 px-4">POD Status</th>
                  <th className="py-3 px-4 text-right">Record</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {deliveredOrders.map((order) => {
                  const vehicle = order.assignedVehicleId
                    ? vehicleById.get(order.assignedVehicleId) ?? null
                    : null;
                  const timestamp = order.deliveredAt
                    ? new Date(order.deliveredAt).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '—';
                  const damaged = order.pod?.damagedCount ?? 0;

                  return (
                    <tr
                      key={order.id}
                      data-testid={`delivered-row-${order.id}`}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900 font-tabular">
                        {order.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">{order.customerName}</p>
                        <p className="text-xs text-slate-500 font-tabular">
                          {formatNumber(order.quantity)} × {order.blockType}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-slate-900 font-medium">
                          {vehicle ? vehicle.name : '—'}
                        </p>
                        <p className="font-mono text-xs text-slate-500 font-tabular">
                          {vehicle ? vehicle.plateNumber : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-700 font-tabular whitespace-nowrap">
                        {timestamp}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {damaged > 0 ? (
                          <span className="inline-flex items-center gap-1 font-medium text-amber-700 font-tabular">
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            {damaged} damaged
                          </span>
                        ) : (
                          <span className="text-slate-600">All intact</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          POD Verified
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onViewPod(order)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>View POD</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
