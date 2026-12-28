export enum RoleView {
  Sales = 'sales',
  Transport = 'transport',
  Driver = 'driver',
  Owner = 'owner',
}

export enum BlockType {
  AAC8 = 'AAC Block 8-inch',
  Solid6 = 'Solid Block 6-inch',
  FlyAsh = 'Fly Ash Brick',
}

export enum OrderStatus {
  Pending = 'pending',
  InTransit = 'in_transit',
  Delivered = 'delivered',
}

export interface BlockSpec {
  type: BlockType;
  dimensions: string;
  weightKg: number;
  unitPriceInr: number;
  unitsPerPallet: number;
  shortLabel: string;
  description: string;
}

export interface Vehicle {
  id: string;
  name: string;
  category: string;
  plateNumber: string;
  maxCapacityTons: number;
  driverName: string;
  driverPhone: string;
  hubLocation: string;
}

export interface PodRecord {
  photoUrl: string;
  photoLabel: string;
  damagedCount: number;
  receivedBy: string;
  signatureDataUrl: string | null;
  signatureConfirmed: boolean;
  notes: string;
  completedAt: string;
}

export interface WhatsAppAlert {
  id: string;
  orderId: string;
  recipientName: string;
  recipientPhone: string;
  message: string;
  sentAt: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  siteEngineerName: string;
  siteLocation: string;
  blockType: BlockType;
  quantity: number;
  deliveryDate: string;
  createdAt: string;
  status: OrderStatus;
  estimatedTons: number;
  estimatedValueInr: number;
  recommendedTruck: string;
  assignedVehicleId: string | null;
  dispatchedAt: string | null;
  deliveredAt: string | null;
  distanceKm: number;
  etaMinutes: number;
  pod: PodRecord | null;
  whatsappAlert: WhatsAppAlert | null;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning';
  actionLabel?: string;
  onAction?: () => void;
}
