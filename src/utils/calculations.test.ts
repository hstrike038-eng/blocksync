import test from 'node:test';
import assert from 'node:assert/strict';
import { BlockType, Order, OrderStatus } from '../types/blocksync';
import {
  calculateLoadMetrics,
  calculateOwnerKpis,
  evaluateCapacityFit,
  formatInr,
  generateNextOrderId,
} from './calculations';

test('calculateLoadMetrics computes exact weight, value, and truck for AAC 8-inch', () => {
  const small = calculateLoadMetrics(BlockType.AAC8, 180);
  assert.equal(small.weightKg, 2700);
  assert.equal(small.weightTons, 2.7);
  assert.equal(small.recommendedTruck, '1x Tata 407');

  const medium = calculateLoadMetrics(BlockType.AAC8, 400);
  assert.equal(medium.weightTons, 6);
  assert.equal(medium.recommendedTruck, '1x Eicher 14ft');

  const heavy = calculateLoadMetrics(BlockType.AAC8, 1000);
  assert.equal(heavy.weightTons, 15);
  assert.equal(heavy.estimatedValueInr, 72000);
  assert.equal(heavy.recommendedTruck, '1x 10-Wheeler Taurus Truck');

  const multi = calculateLoadMetrics(BlockType.AAC8, 1600);
  assert.equal(multi.weightTons, 24);
  assert.equal(multi.truckCount, 2);
  assert.equal(multi.recommendedTruck, '2x 10-Wheeler Taurus Truck');
});

test('calculateLoadMetrics computes Fly Ash Brick and Solid Block weights accurately', () => {
  const flyAsh = calculateLoadMetrics(BlockType.FlyAsh, 2000);
  assert.equal(flyAsh.weightTons, 6);
  assert.equal(flyAsh.recommendedTruck, '1x Eicher 14ft');

  const solid = calculateLoadMetrics(BlockType.Solid6, 500);
  assert.equal(solid.weightTons, 9);
  assert.equal(solid.recommendedTruck, '1x 10-Wheeler Taurus Truck');
});

test('evaluateCapacityFit flags optimal, tight, and overload states', () => {
  assert.equal(evaluateCapacityFit(5.2, 7).fit, 'optimal');
  assert.equal(evaluateCapacityFit(6.5, 7).fit, 'tight');
  assert.equal(evaluateCapacityFit(9.2, 7).fit, 'overload');
});

test('generateNextOrderId increments highest existing ID safely', () => {
  const sampleOrders = [
    { id: 'BS-1042' },
    { id: 'BS-1049' },
    { id: 'BS-1045' },
  ] as Order[];
  assert.equal(generateNextOrderId(sampleOrders), 'BS-1050');
  assert.equal(generateNextOrderId([]), 'BS-1041');
});

test('calculateOwnerKpis sums dispatched blocks, active trucks, pending count, and INR revenue', () => {
  const orders: Order[] = [
    {
      id: 'BS-1041',
      customerName: 'A',
      customerPhone: '1',
      siteEngineerName: 'E1',
      siteLocation: 'OMR',
      blockType: BlockType.AAC8,
      quantity: 400,
      deliveryDate: '2026-12-27',
      createdAt: '2026-12-27T08:00:00Z',
      status: OrderStatus.Pending,
      estimatedTons: 6,
      estimatedValueInr: 28800,
      recommendedTruck: '1x Eicher 14ft',
      assignedVehicleId: null,
      dispatchedAt: null,
      deliveredAt: null,
      distanceKm: 18,
      etaMinutes: 40,
      pod: null,
      whatsappAlert: null,
    },
    {
      id: 'BS-1042',
      customerName: 'B',
      customerPhone: '2',
      siteEngineerName: 'E2',
      siteLocation: 'Tambaram',
      blockType: BlockType.Solid6,
      quantity: 500,
      deliveryDate: '2026-12-27',
      createdAt: '2026-12-27T07:00:00Z',
      status: OrderStatus.InTransit,
      estimatedTons: 9,
      estimatedValueInr: 22000,
      recommendedTruck: '1x 10-Wheeler Taurus Truck',
      assignedVehicleId: 'veh-1',
      dispatchedAt: '2026-12-27T07:30:00Z',
      deliveredAt: null,
      distanceKm: 24,
      etaMinutes: 55,
      pod: null,
      whatsappAlert: null,
    },
    {
      id: 'BS-1043',
      customerName: 'C',
      customerPhone: '3',
      siteEngineerName: 'E3',
      siteLocation: 'Porur',
      blockType: BlockType.FlyAsh,
      quantity: 2000,
      deliveryDate: '2026-12-27',
      createdAt: '2026-12-27T06:00:00Z',
      status: OrderStatus.Delivered,
      estimatedTons: 6,
      estimatedValueInr: 18000,
      recommendedTruck: '1x Eicher 14ft',
      assignedVehicleId: 'veh-2',
      dispatchedAt: '2026-12-27T06:20:00Z',
      deliveredAt: '2026-12-27T07:45:00Z',
      distanceKm: 14,
      etaMinutes: 35,
      pod: {
        photoUrl: '/test.jpg',
        photoLabel: 'Site unload',
        damagedCount: 5,
        receivedBy: 'Suresh',
        signatureDataUrl: null,
        signatureConfirmed: true,
        notes: '',
        completedAt: '2026-12-27T07:45:00Z',
      },
      whatsappAlert: null,
    },
  ];

  const kpis = calculateOwnerKpis(orders);
  assert.equal(kpis.totalBlocksDispatchedToday, 2500);
  assert.equal(kpis.activeTrucksOnRoad, 1);
  assert.equal(kpis.pendingOrders, 1);
  assert.equal(kpis.deliveredOrders, 1);
  assert.equal(kpis.estimatedDailyRevenueInr, 40000);
  assert.equal(kpis.totalDamagedBlocks, 5);
});

test('formatInr formats Indian rupee grouping properly', () => {
  assert.equal(formatInr(124500), '₹1,24,500');
});
