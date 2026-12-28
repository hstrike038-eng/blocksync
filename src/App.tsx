import { useCallback, useEffect, useState } from 'react';
import {
  BlockType,
  Order,
  OrderStatus,
  PodRecord,
  RoleView,
  ToastMessage,
  Vehicle,
  WhatsAppAlert,
} from './types/blocksync';
import {
  buildWhatsAppMessage,
  calculateLoadMetrics,
  estimateDistanceForSite,
  formatNumber,
  generateNextOrderId,
} from './utils/calculations';
import { createInitialOrders, VEHICLES } from './data/seedData';
import { TopNav } from './components/TopNav';
import { SalesManagerView } from './components/SalesManagerView';
import { TransportBoardView } from './components/TransportBoardView';
import { DriverMobileView } from './components/DriverMobileView';
import { OwnerDashboardView } from './components/OwnerDashboardView';
import { AllocateVehicleModal } from './components/AllocateVehicleModal';
import { WhatsAppPreviewModal } from './components/WhatsAppPreviewModal';
import {
  CallSiteModal,
  NavigationModal,
  ProofOfDeliveryModal,
} from './components/DriverModals';
import { ViewPodModal } from './components/ViewPodModal';
import { ToastContainer } from './components/ToastContainer';

const STORAGE_KEY = 'blocksync_orders_v1';

function loadInitialOrders(): Order[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialOrders();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as Order[];
    }
  } catch {
    // Fallback to clean seed data if localStorage is unavailable or malformed
  }
  return createInitialOrders();
}

export default function App() {
  const [activeRole, setActiveRole] = useState<RoleView>(RoleView.Sales);
  const [orders, setOrders] = useState<Order[]>(loadInitialOrders);
  const [selectedDriverOrderId, setSelectedDriverOrderId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modal state
  const [allocatingOrder, setAllocatingOrder] = useState<Order | null>(null);
  const [previewWhatsApp, setPreviewWhatsApp] = useState<WhatsAppAlert | null>(null);
  const [viewingPodOrder, setViewingPodOrder] = useState<Order | null>(null);
  const [navModalData, setNavModalData] = useState<{ order: Order; vehicle: Vehicle } | null>(null);
  const [callModalOrder, setCallModalOrder] = useState<Order | null>(null);
  const [podModalOrder, setPodModalOrder] = useState<Order | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6000);
    },
    [],
  );

  const busyVehicleIds = new Set(
    orders
      .filter((o) => o.status === OrderStatus.InTransit && o.assignedVehicleId)
      .map((o) => o.assignedVehicleId as string),
  );

  const pendingCount = orders.filter((o) => o.status === OrderStatus.Pending).length;
  const inTransitCount = orders.filter((o) => o.status === OrderStatus.InTransit).length;

  const handleCreateOrder = (payload: {
    customerName: string;
    customerPhone: string;
    siteEngineerName: string;
    siteLocation: string;
    blockType: BlockType;
    quantity: number;
    deliveryDate: string;
  }) => {
    const calc = calculateLoadMetrics(payload.blockType, payload.quantity);
    const route = estimateDistanceForSite(payload.siteLocation);
    const newId = generateNextOrderId(orders);

    const newOrder: Order = {
      id: newId,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      siteEngineerName: payload.siteEngineerName,
      siteLocation: payload.siteLocation,
      blockType: payload.blockType,
      quantity: payload.quantity,
      deliveryDate: payload.deliveryDate,
      createdAt: new Date().toISOString(),
      status: OrderStatus.Pending,
      estimatedTons: calc.weightTons,
      estimatedValueInr: calc.estimatedValueInr,
      recommendedTruck: calc.recommendedTruck,
      assignedVehicleId: null,
      dispatchedAt: null,
      deliveredAt: null,
      distanceKm: route.distanceKm,
      etaMinutes: route.etaMinutes,
      pod: null,
      whatsappAlert: null,
    };

    setOrders((prev) => [newOrder, ...prev]);

    pushToast({
      title: `Order ${newId} added to Pending Dispatch`,
      description: `${formatNumber(payload.quantity)} × ${payload.blockType} for ${payload.customerName} (${calc.weightTons.toFixed(2)} T).`,
      tone: 'success',
      actionLabel: 'Open Transport Board',
      onAction: () => setActiveRole(RoleView.Transport),
    });
  };

  const handleAssignVehicle = (orderId: string, vehicleId: string) => {
    const vehicle = VEHICLES.find((v) => v.id === vehicleId);
    const order = orders.find((o) => o.id === orderId);
    if (!vehicle || !order) return;

    const dispatchedAt = new Date().toISOString();
    const alert: WhatsAppAlert = {
      id: `wa-${Date.now()}`,
      orderId: order.id,
      recipientName: order.customerName,
      recipientPhone: order.customerPhone,
      message: buildWhatsAppMessage(order, vehicle),
      sentAt: dispatchedAt,
    };

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: OrderStatus.InTransit,
              assignedVehicleId: vehicle.id,
              dispatchedAt,
              whatsappAlert: alert,
            }
          : o,
      ),
    );

    setSelectedDriverOrderId(orderId);
    setAllocatingOrder(null);

    pushToast({
      title: `${vehicle.plateNumber} assigned · WhatsApp alert sent`,
      description: `${order.id} dispatched to ${order.customerName} with driver ${vehicle.driverName}.`,
      tone: 'success',
      actionLabel: 'Preview WhatsApp Message',
      onAction: () => setPreviewWhatsApp(alert),
    });
  };

  const handleCompleteDelivery = (orderId: string, pod: PodRecord) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: OrderStatus.Delivered,
              deliveredAt: pod.completedAt,
              pod,
            }
          : o,
      ),
    );

    setPodModalOrder(null);
    if (selectedDriverOrderId === orderId) {
      setSelectedDriverOrderId(null);
    }

    pushToast({
      title: `${orderId} marked Delivered · POD verified`,
      description:
        pod.damagedCount > 0
          ? `Signed by ${pod.receivedBy}. ${pod.damagedCount} damaged blocks logged.`
          : `Signed by ${pod.receivedBy}. All blocks received intact.`,
      tone: 'success',
      actionLabel: 'View Owner Dashboard',
      onAction: () => setActiveRole(RoleView.Owner),
    });
  };

  const handleResetDemo = () => {
    const fresh = createInitialOrders();
    setOrders(fresh);
    setSelectedDriverOrderId(null);
    setAllocatingOrder(null);
    setPreviewWhatsApp(null);
    setViewingPodOrder(null);
    setNavModalData(null);
    setCallModalOrder(null);
    setPodModalOrder(null);
    pushToast({
      title: 'Demo data restored',
      description: 'Reset orders and fleet status back to initial Chennai pitch dataset.',
      tone: 'info',
    });
  };

  const viewingPodVehicle = viewingPodOrder?.assignedVehicleId
    ? VEHICLES.find((v) => v.id === viewingPodOrder.assignedVehicleId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopNav
        activeRole={activeRole}
        onSelectRole={setActiveRole}
        pendingCount={pendingCount}
        inTransitCount={inTransitCount}
        onResetDemo={handleResetDemo}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeRole === RoleView.Sales && (
          <SalesManagerView
            orders={orders}
            onCreateOrder={handleCreateOrder}
            onJumpToTransport={() => setActiveRole(RoleView.Transport)}
          />
        )}

        {activeRole === RoleView.Transport && (
          <TransportBoardView
            orders={orders}
            vehicles={VEHICLES}
            onOpenAllocateModal={(order) => setAllocatingOrder(order)}
            onPreviewWhatsApp={(alert) => setPreviewWhatsApp(alert)}
            onViewPod={(order) => setViewingPodOrder(order)}
            onOpenDriverTrip={(orderId) => {
              setSelectedDriverOrderId(orderId);
              setActiveRole(RoleView.Driver);
            }}
          />
        )}

        {activeRole === RoleView.Driver && (
          <DriverMobileView
            orders={orders}
            vehicles={VEHICLES}
            selectedOrderId={selectedDriverOrderId}
            onSelectOrder={setSelectedDriverOrderId}
            onOpenMaps={(order, vehicle) => setNavModalData({ order, vehicle })}
            onOpenCall={(order) => setCallModalOrder(order)}
            onOpenPod={(order) => setPodModalOrder(order)}
            onJumpToTransport={() => setActiveRole(RoleView.Transport)}
          />
        )}

        {activeRole === RoleView.Owner && (
          <OwnerDashboardView
            orders={orders}
            vehicles={VEHICLES}
            onViewPod={(order) => setViewingPodOrder(order)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>BlockSync · Construction Material Dispatch &amp; Delivery</span>
          <span>Changes sync live across all 4 role views</span>
        </div>
      </footer>

      {/* Modals */}
      {allocatingOrder && (
        <AllocateVehicleModal
          order={allocatingOrder}
          vehicles={VEHICLES}
          busyVehicleIds={busyVehicleIds}
          onClose={() => setAllocatingOrder(null)}
          onAssign={handleAssignVehicle}
        />
      )}

      {previewWhatsApp && (
        <WhatsAppPreviewModal
          alert={previewWhatsApp}
          onClose={() => setPreviewWhatsApp(null)}
        />
      )}

      {viewingPodOrder && (
        <ViewPodModal
          order={viewingPodOrder}
          vehicle={viewingPodVehicle}
          onClose={() => setViewingPodOrder(null)}
        />
      )}

      {navModalData && (
        <NavigationModal
          order={navModalData.order}
          vehicle={navModalData.vehicle}
          onClose={() => setNavModalData(null)}
        />
      )}

      {callModalOrder && (
        <CallSiteModal
          order={callModalOrder}
          onClose={() => setCallModalOrder(null)}
        />
      )}

      {podModalOrder && (
        <ProofOfDeliveryModal
          order={podModalOrder}
          onClose={() => setPodModalOrder(null)}
          onComplete={handleCompleteDelivery}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
