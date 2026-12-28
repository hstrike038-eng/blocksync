import { BlockSpec, BlockType, Order, OrderStatus, Vehicle } from '../types/blocksync';

export const BLOCK_SPECS: Record<BlockType, BlockSpec> = {
  [BlockType.AAC8]: {
    type: BlockType.AAC8,
    dimensions: '600 × 200 × 200 mm',
    weightKg: 15,
    unitPriceInr: 72,
    unitsPerPallet: 45,
    shortLabel: 'AAC 8"',
    description: 'Lightweight autoclaved aerated concrete block for external walls.',
  },
  [BlockType.Solid6]: {
    type: BlockType.Solid6,
    dimensions: '400 × 200 × 150 mm',
    weightKg: 18,
    unitPriceInr: 44,
    unitsPerPallet: 60,
    shortLabel: 'Solid 6"',
    description: 'High-compressive strength load-bearing concrete masonry block.',
  },
  [BlockType.FlyAsh]: {
    type: BlockType.FlyAsh,
    dimensions: '230 × 110 × 75 mm',
    weightKg: 3,
    unitPriceInr: 9,
    unitsPerPallet: 500,
    shortLabel: 'Fly Ash',
    description: 'Eco-grade dense fly ash brick for partition walls and infill.',
  },
};

export const TRUCK_TIERS = [
  { label: 'Tata 407', capacityTons: 3 },
  { label: 'Eicher 14ft', capacityTons: 7 },
  { label: 'BharatBenz 10-Wheeler', capacityTons: 16 },
] as const;

export type CapacityFit = 'optimal' | 'tight' | 'overload';

export interface LoadCalculation {
  weightKg: number;
  weightTons: number;
  estimatedValueInr: number;
  palletsNeeded: number;
  recommendedTruck: string;
  truckCount: number;
  truckLabel: string;
  utilizationPercent: number;
}

export function calculateLoadMetrics(blockType: BlockType, quantity: number): LoadCalculation {
  const spec = BLOCK_SPECS[blockType];
  const safeQty = Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 0;
  const weightKg = safeQty * spec.weightKg;
  const weightTons = Math.round((weightKg / 1000) * 100) / 100;
  const estimatedValueInr = safeQty * spec.unitPriceInr;
  const palletsNeeded = safeQty > 0 ? Math.ceil(safeQty / spec.unitsPerPallet) : 0;

  if (safeQty === 0) {
    return {
      weightKg: 0,
      weightTons: 0,
      estimatedValueInr: 0,
      palletsNeeded: 0,
      recommendedTruck: 'Enter quantity to calculate truck',
      truckCount: 0,
      truckLabel: 'Pending',
      utilizationPercent: 0,
    };
  }

  let truckLabel = 'BharatBenz 10-Wheeler';
  let truckCount = 1;
  let totalCapacity = 16;

  if (weightTons <= 3) {
    truckLabel = 'Tata 407';
    totalCapacity = 3;
  } else if (weightTons <= 7) {
    truckLabel = 'Eicher 14ft';
    totalCapacity = 7;
  } else if (weightTons <= 16) {
    truckLabel = '10-Wheeler Taurus Truck';
    totalCapacity = 16;
  } else {
    truckLabel = '10-Wheeler Taurus Truck';
    truckCount = Math.ceil(weightTons / 16);
    totalCapacity = truckCount * 16;
  }

  const utilizationPercent = Math.min(100, Math.round((weightTons / totalCapacity) * 100));
  const recommendedTruck = `${truckCount}x ${truckLabel}`;

  return {
    weightKg,
    weightTons,
    estimatedValueInr,
    palletsNeeded,
    recommendedTruck,
    truckCount,
    truckLabel,
    utilizationPercent,
  };
}

export function evaluateCapacityFit(orderTons: number, maxCapacityTons: number): {
  fit: CapacityFit;
  utilizationPercent: number;
  label: string;
} {
  if (maxCapacityTons <= 0) {
    return { fit: 'overload', utilizationPercent: 100, label: 'Unavailable' };
  }
  const utilizationPercent = Math.round((orderTons / maxCapacityTons) * 100);
  if (orderTons > maxCapacityTons) {
    return {
      fit: 'overload',
      utilizationPercent,
      label: `Overload by ${(orderTons - maxCapacityTons).toFixed(2)} T`,
    };
  }
  if (utilizationPercent >= 88) {
    return {
      fit: 'tight',
      utilizationPercent,
      label: `High load · ${utilizationPercent}% full`,
    };
  }
  return {
    fit: 'optimal',
    utilizationPercent,
    label: `Fits cleanly · ${utilizationPercent}% full`,
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

export function formatTons(tons: number): string {
  return `${tons.toFixed(2)} T`;
}

export function generateNextOrderId(existingOrders: Order[]): string {
  const maxNum = existingOrders.reduce((max, order) => {
    const match = order.id.match(/(\d+)$/);
    if (!match) return max;
    const parsed = Number.parseInt(match[1], 10);
    return Number.isFinite(parsed) && parsed > max ? parsed : max;
  }, 1040);
  return `BS-${maxNum + 1}`;
}

export function buildWhatsAppMessage(order: Order, vehicle: Vehicle): string {
  return [
    `Hello ${order.customerName}, your BlockSync order ${order.id} has been dispatched.`,
    `Material: ${formatNumber(order.quantity)} × ${order.blockType} (${formatTons(order.estimatedTons)})`,
    `Vehicle: ${vehicle.name} (${vehicle.plateNumber})`,
    `Driver: ${vehicle.driverName} · ${vehicle.driverPhone}`,
    `Drop Site: ${order.siteLocation}`,
    `Estimated Arrival: ~${order.etaMinutes} mins`,
  ].join('\n');
}

export interface OwnerKpis {
  totalBlocksDispatchedToday: number;
  activeTrucksOnRoad: number;
  pendingOrders: number;
  deliveredOrders: number;
  estimatedDailyRevenueInr: number;
  totalDamagedBlocks: number;
  materialBreakdown: Array<{
    type: BlockType;
    shortLabel: string;
    quantity: number;
    tons: number;
    revenueInr: number;
    sharePercent: number;
  }>;
}

export function calculateOwnerKpis(orders: Order[]): OwnerKpis {
  const activeOrders = orders.filter((o) => o.status === OrderStatus.InTransit);
  const deliveredOrders = orders.filter((o) => o.status === OrderStatus.Delivered);
  const pendingOrders = orders.filter((o) => o.status === OrderStatus.Pending);
  const dispatchedOrders = [...activeOrders, ...deliveredOrders];

  const totalBlocksDispatchedToday = dispatchedOrders.reduce((sum, o) => sum + o.quantity, 0);
  const activeVehicleIds = new Set(
    activeOrders.map((o) => o.assignedVehicleId).filter((id): id is string => Boolean(id)),
  );
  const estimatedDailyRevenueInr = dispatchedOrders.reduce((sum, o) => sum + o.estimatedValueInr, 0);
  const totalDamagedBlocks = deliveredOrders.reduce(
    (sum, o) => sum + (o.pod?.damagedCount ?? 0),
    0,
  );

  const totalTonnage = dispatchedOrders.reduce((sum, o) => sum + o.estimatedTons, 0);

  const materialBreakdown = Object.values(BlockType).map((type) => {
    const matching = dispatchedOrders.filter((o) => o.blockType === type);
    const quantity = matching.reduce((sum, o) => sum + o.quantity, 0);
    const tons = Math.round(matching.reduce((sum, o) => sum + o.estimatedTons, 0) * 100) / 100;
    const revenueInr = matching.reduce((sum, o) => sum + o.estimatedValueInr, 0);
    const sharePercent = totalTonnage > 0 ? Math.round((tons / totalTonnage) * 100) : 0;

    return {
      type,
      shortLabel: BLOCK_SPECS[type].shortLabel,
      quantity,
      tons,
      revenueInr,
      sharePercent,
    };
  });

  return {
    totalBlocksDispatchedToday,
    activeTrucksOnRoad: activeVehicleIds.size,
    pendingOrders: pendingOrders.length,
    deliveredOrders: deliveredOrders.length,
    estimatedDailyRevenueInr,
    totalDamagedBlocks,
    materialBreakdown,
  };
}

export function estimateDistanceForSite(siteLocation: string): {
  distanceKm: number;
  etaMinutes: number;
} {
  const lower = siteLocation.toLowerCase();
  if (lower.includes('sholinganallur') || lower.includes('omr')) {
    return { distanceKm: 18.4, etaMinutes: 42 };
  }
  if (lower.includes('tambaram') || lower.includes('perungalathur')) {
    return { distanceKm: 24.1, etaMinutes: 55 };
  }
  if (lower.includes('porur') || lower.includes('guindy')) {
    return { distanceKm: 14.2, etaMinutes: 35 };
  }
  if (lower.includes('ambattur') || lower.includes('avadi')) {
    return { distanceKm: 27.6, etaMinutes: 64 };
  }
  return { distanceKm: 16.5, etaMinutes: 38 };
}
