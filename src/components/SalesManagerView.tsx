import { useState } from 'react';
import { Truck, Scale, PackageCheck, ArrowRight, Plus } from 'lucide-react';
import { BlockType, Order } from '../types/blocksync';
import {
  BLOCK_SPECS,
  calculateLoadMetrics,
  estimateDistanceForSite,
  formatInr,
  formatNumber,
  formatTons,
} from '../utils/calculations';
import { SITE_SUGGESTIONS, YARD_IMAGE_URL } from '../data/seedData';

interface SalesManagerViewProps {
  orders: Order[];
  onCreateOrder: (payload: {
    customerName: string;
    customerPhone: string;
    siteEngineerName: string;
    siteLocation: string;
    blockType: BlockType;
    quantity: number;
    deliveryDate: string;
  }) => void;
  onJumpToTransport: () => void;
}

function getTodayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export function SalesManagerView({
  orders,
  onCreateOrder,
  onJumpToTransport,
}: SalesManagerViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [siteEngineerName, setSiteEngineerName] = useState('');
  const [siteLocation, setSiteLocation] = useState('');
  const [blockType, setBlockType] = useState<BlockType>(BlockType.AAC8);
  const [quantity, setQuantity] = useState<string>('1000');
  const [deliveryDate, setDeliveryDate] = useState<string>(getTodayIso());
  const [error, setError] = useState<string>('');

  const numericQty = Number.parseInt(quantity, 10) || 0;
  const spec = BLOCK_SPECS[blockType];
  const calc = calculateLoadMetrics(blockType, numericQty);
  const routeEstimate = siteLocation.trim()
    ? estimateDistanceForSite(siteLocation)
    : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Enter customer or contractor name.');
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setError('Enter a valid 10-digit phone number.');
      return;
    }
    if (!siteLocation.trim()) {
      setError('Enter the delivery site location.');
      return;
    }
    if (numericQty <= 0) {
      setError('Enter a block quantity greater than zero.');
      return;
    }
    if (!deliveryDate) {
      setError('Select a delivery date.');
      return;
    }

    onCreateOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      siteEngineerName: siteEngineerName.trim() || `${customerName.trim()} Site Lead`,
      siteLocation: siteLocation.trim(),
      blockType,
      quantity: numericQty,
      deliveryDate,
    });

    setCustomerName('');
    setCustomerPhone('');
    setSiteEngineerName('');
    setSiteLocation('');
    setQuantity('600');
    setError('');
  };

  const recentOrders = orders.slice(0, 4);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-sm font-medium text-orange-600">Sales Manager</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1 text-balance">
            New Order Entry
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Create contractor orders with live tonnage calculation and instant dispatch handoff.
          </p>
        </div>
        <button
          type="button"
          onClick={onJumpToTransport}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <span>View Dispatch Board</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Main 2-column split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Order Entry Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
          noValidate
        >
          <h2 className="text-lg font-semibold text-slate-900">Order &amp; Site Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="sales-customer-name"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Customer / Contractor Name
              </label>
              <input
                id="sales-customer-name"
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setError('');
                }}
                placeholder="e.g., Sri Balaji Constructions"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="sales-phone"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Phone Number
              </label>
              <input
                id="sales-phone"
                type="tel"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  setError('');
                }}
                placeholder="e.g., +91 98401 55210"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono font-tabular bg-white border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="sales-site"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Site Location
              </label>
              <input
                id="sales-site"
                type="text"
                list="chennai-site-suggestions"
                value={siteLocation}
                onChange={(e) => {
                  setSiteLocation(e.target.value);
                  setError('');
                }}
                placeholder="e.g., OMR, Sholinganallur"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none"
              />
              <datalist id="chennai-site-suggestions">
                {SITE_SUGGESTIONS.map((site) => (
                  <option key={site} value={site} />
                ))}
              </datalist>
            </div>
            <div>
              <label
                htmlFor="sales-engineer"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Site Engineer (Optional)
              </label>
              <input
                id="sales-engineer"
                type="text"
                value={siteEngineerName}
                onChange={(e) => setSiteEngineerName(e.target.value)}
                placeholder="e.g., Ramesh Natarajan"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Quick site presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Quick sites:</span>
            {['OMR, Sholinganallur', 'Tambaram East', 'Porur Mount Poonamallee Rd', 'Velachery Bypass Road'].map(
              (site) => (
                <button
                  key={site}
                  type="button"
                  onClick={() => {
                    setSiteLocation(site);
                    setError('');
                  }}
                  className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 rounded-md transition-colors cursor-pointer"
                >
                  {site}
                </button>
              ),
            )}
          </div>

          {/* Material Selection */}
          <div>
            <label
              htmlFor="sales-block-type"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Block Type
            </label>
            <select
              id="sales-block-type"
              value={blockType}
              onChange={(e) => setBlockType(e.target.value as BlockType)}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none font-medium"
            >
              {Object.values(BlockType).map((bt) => {
                const s = BLOCK_SPECS[bt];
                return (
                  <option key={bt} value={bt}>
                    {bt} — {s.weightKg} kg/unit · {formatInr(s.unitPriceInr)}/unit
                  </option>
                );
              })}
            </select>
            <p className="text-xs text-slate-500 mt-1.5">
              {spec.dimensions} · {spec.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="sales-quantity"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Quantity (Blocks / Bricks)
              </label>
              <input
                id="sales-quantity"
                type="number"
                min={1}
                step={10}
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  setError('');
                }}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono font-semibold font-tabular bg-white border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[200, 450, 1000, 2000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setQuantity(String(preset));
                      setError('');
                    }}
                    className="px-2 py-1 text-xs font-mono font-tabular text-slate-600 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                  >
                    {formatNumber(preset)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label
                htmlFor="sales-delivery-date"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Delivery Date
              </label>
              <input
                id="sales-delivery-date"
                type="date"
                value={deliveryDate}
                onChange={(e) => {
                  setDeliveryDate(e.target.value);
                  setError('');
                }}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono font-tabular bg-white border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p
              className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
              role="alert"
            >
              {error}
            </p>
          )}

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Submitted orders appear immediately in Transport&apos;s Pending Dispatch queue.
            </p>
            <button
              type="submit"
              className="min-h-[48px] px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Send to Pending Dispatch</span>
            </button>
          </div>
        </form>

        {/* Right: Smart Auto-Calculator */}
        <aside className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-slate-900 text-white rounded-xl overflow-hidden border border-slate-800 flex-1 flex flex-col">
            <div className="relative h-44 bg-slate-800 overflow-hidden shrink-0">
              <img
                src={YARD_IMAGE_URL}
                alt="Palletized AAC blocks, solid concrete blocks, and fly ash bricks at supply yard"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/45 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6">
                <p className="text-xs font-medium text-orange-400">Smart Auto-Calculator</p>
                <h2 className="text-2xl font-bold text-white mt-0.5">
                  Live Load &amp; Fleet Estimator
                </h2>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                {/* Primary tonnage display */}
                <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                      Total Estimated Weight
                    </p>
                    <p
                      data-testid="calc-tonnage"
                      className="font-mono text-4xl font-bold text-white font-tabular mt-1"
                    >
                      {formatTons(calc.weightTons)}
                    </p>
                    <p className="text-xs text-slate-400 font-mono font-tabular mt-1">
                      {formatNumber(numericQty)} × {spec.weightKg} kg = {formatNumber(calc.weightKg)} kg
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Est. Order Value</p>
                    <p
                      data-testid="calc-value"
                      className="font-mono text-2xl font-bold text-orange-400 font-tabular mt-1"
                    >
                      {formatInr(calc.estimatedValueInr)}
                    </p>
                    <p className="text-xs text-slate-400 font-tabular mt-1">
                      ~{calc.palletsNeeded} {calc.palletsNeeded === 1 ? 'pallet' : 'pallets'}
                    </p>
                  </div>
                </div>

                {/* Truck Recommendation */}
                <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-4">
                  <p className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                    Recommended Vehicle
                  </p>
                  <p
                    data-testid="calc-truck"
                    className="text-lg font-bold text-white mt-1"
                  >
                    Recommended: {calc.recommendedTruck}
                  </p>

                  {/* Load fill gauge */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
                      <span>Estimated payload utilization</span>
                      <span className="font-mono font-tabular">{calc.utilizationPercent}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-orange-500 rounded-full transition-all duration-200"
                        style={{ width: `${calc.utilizationPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Fleet capacity reference tiers */}
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  {[
                    { name: 'Tata 407', cap: 'Up to 3 T', active: calc.truckLabel === 'Tata 407' },
                    { name: 'Eicher 14ft', cap: '3–7 T', active: calc.truckLabel === 'Eicher 14ft' },
                    {
                      name: '10-Wheeler',
                      cap: '7–16 T',
                      active: calc.truckLabel.includes('10-Wheeler'),
                    },
                  ].map((tier) => (
                    <div
                      key={tier.name}
                      className={`rounded-lg px-2 py-2 border text-xs transition-colors ${
                        tier.active
                          ? 'bg-orange-500/15 border-orange-500/60 text-orange-300'
                          : 'bg-slate-800/50 border-slate-800 text-slate-400'
                      }`}
                    >
                      <p className="font-semibold">{tier.name}</p>
                      <p className="font-mono text-[11px] font-tabular mt-0.5">{tier.cap}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rate card & distance reference */}
              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <PackageCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  Rate: {formatInr(spec.unitPriceInr)} / unit
                </span>
                {routeEstimate ? (
                  <span className="font-mono font-tabular text-slate-300">
                    ~{routeEstimate.distanceKm} km · {routeEstimate.etaMinutes} min haul
                  </span>
                ) : (
                  <span>Enter site for haul estimate</span>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Recent orders feed */}
      <section className="pt-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-900">Recently Created Orders</h2>
          <span className="text-xs text-slate-500 font-tabular">
            Showing {recentOrders.length} of {orders.length} total
          </span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Site Location</th>
                <th className="py-3 px-4">Material</th>
                <th className="py-3 px-4 text-right">Weight</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900 font-tabular">
                    {order.id}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">{order.customerName}</td>
                  <td className="py-3 px-4 text-slate-600">{order.siteLocation}</td>
                  <td className="py-3 px-4 text-slate-700 font-tabular">
                    {formatNumber(order.quantity)} × {BLOCK_SPECS[order.blockType].shortLabel}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-900 font-tabular">
                    {formatTons(order.estimatedTons)}
                  </td>
                  <td className="py-3 px-4 text-right text-xs font-semibold capitalize">
                    <span
                      className={
                        order.status === 'delivered'
                          ? 'text-emerald-700'
                          : order.status === 'in_transit'
                            ? 'text-orange-600'
                            : 'text-slate-600'
                      }
                    >
                      {order.status === 'in_transit'
                        ? 'In Transit'
                        : order.status === 'delivered'
                          ? 'Delivered'
                          : 'Pending Dispatch'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
