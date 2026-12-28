import { useEffect, useRef, useState } from 'react';
import {
  X,
  Navigation,
  Phone,
  Camera,
  Upload,
  Eraser,
  CheckCircle2,
  MapPin,
  Clock,
  Volume2,
  MicOff,
} from 'lucide-react';
import { Order, PodRecord, Vehicle } from '../types/blocksync';
import { POD_SAMPLE_IMAGE_URL, ROUTE_MAP_IMAGE_URL } from '../data/seedData';
import { formatNumber } from '../utils/calculations';

/* ======================== Simulated Google Maps Modal ======================== */
interface NavigationModalProps {
  order: Order;
  vehicle: Vehicle;
  onClose: () => void;
}

export function NavigationModal({ order, vehicle, onClose }: NavigationModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nav-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-orange-500 flex items-center justify-center shrink-0">
              <Navigation className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="nav-modal-title" className="text-base font-semibold truncate">
                Turn-by-Turn Route Preview
              </h2>
              <p className="text-xs text-slate-300 truncate">
                {vehicle.plateNumber} · Simulated Google Maps Navigation
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-white rounded-lg cursor-pointer"
            aria-label="Close navigation modal"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Simulated Map surface */}
        <div className="relative h-72 sm:h-80 bg-slate-200 overflow-hidden">
          <img
            src={ROUTE_MAP_IMAGE_URL}
            alt="Map corridor towards delivery site"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 640 320"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 110 265 C 180 230, 230 190, 290 175 C 360 158, 415 110, 495 75"
              stroke="#0F172A"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
              opacity="0.25"
            />
            <path
              d="M 110 265 C 180 230, 230 190, 290 175 C 360 158, 415 110, 495 75"
              stroke="#F97316"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="12 8"
              fill="none"
            />
            <circle cx="110" cy="265" r="9" fill="#0F172A" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="495" cy="75" r="11" fill="#F97316" stroke="#FFFFFF" strokeWidth="3" />
          </svg>

          {/* Route turn card */}
          <div className="absolute top-3 left-3 right-3 sm:right-auto sm:max-w-sm bg-slate-900/95 text-white rounded-lg p-3.5 shadow-lg">
            <p className="text-xs text-orange-400 font-semibold">Next instruction in 1.2 km</p>
            <p className="text-sm font-semibold mt-0.5">
              Continue straight onto Rajiv Gandhi Salai (OMR)
            </p>
          </div>

          {/* Origin / Destination labels */}
          <div className="absolute bottom-3 left-3 bg-white/95 border border-slate-200 rounded-md px-2.5 py-1 text-xs font-medium text-slate-900 shadow-xs">
            Start: {vehicle.hubLocation}
          </div>
          <div className="absolute bottom-3 right-3 bg-white/95 border border-slate-200 rounded-md px-2.5 py-1 text-xs font-semibold text-orange-600 shadow-xs flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="max-w-[160px] truncate">{order.siteLocation}</span>
          </div>
        </div>

        {/* ETA Bar */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                ETA
              </p>
              <p className="font-mono text-xl font-bold text-slate-900 font-tabular">
                {order.etaMinutes} min
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Distance Left</p>
              <p className="font-mono text-xl font-bold text-slate-900 font-tabular">
                {order.distanceKm} km
              </p>
            </div>
            <div className="hidden sm:block">
              <p className="text-xs text-slate-500">Traffic Condition</p>
              <p className="text-sm font-semibold text-emerald-700">Moderate flow</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            Exit Map Preview
          </button>
        </div>
      </div>
    </div>
  );
}

/* ======================== Simulated Call Modal ======================== */
interface CallSiteModalProps {
  order: Order;
  onClose: () => void;
}

export function CallSiteModal({ order, onClose }: CallSiteModalProps) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="call-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-slate-900 text-white rounded-2xl border border-slate-700 shadow-2xl p-6 text-center animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs text-slate-400">Simulated Site Call · {order.id}</p>
        <div className="w-16 h-16 rounded-full bg-slate-800 border border-slate-700 mx-auto mt-5 flex items-center justify-center">
          <Phone className="w-7 h-7 text-orange-400" aria-hidden="true" />
        </div>
        <h2 id="call-modal-title" className="text-2xl font-bold mt-4">
          {order.siteEngineerName}
        </h2>
        <p className="text-sm text-slate-300 mt-0.5">{order.customerName}</p>
        <p className="font-mono text-sm text-slate-400 mt-1 font-tabular">
          {order.customerPhone}
        </p>
        <p className="font-mono text-lg font-semibold text-emerald-400 mt-4 font-tabular">
          {mins}:{secs}
        </p>

        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-pressed={muted}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              muted ? 'bg-white text-slate-900' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
            aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
          >
            <MicOff className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setSpeaker((s) => !s)}
            aria-pressed={speaker}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              speaker ? 'bg-white text-slate-900' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
            aria-label={speaker ? 'Turn speaker off' : 'Turn speaker on'}
          >
            <Volume2 className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-7 w-full min-h-[48px] rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm cursor-pointer transition-colors"
        >
          End Call
        </button>
      </div>
    </div>
  );
}

/* ======================== Proof of Delivery Modal ======================== */
interface ProofOfDeliveryModalProps {
  order: Order;
  onClose: () => void;
  onComplete: (orderId: string, pod: PodRecord) => void;
}

export function ProofOfDeliveryModal({
  order,
  onClose,
  onComplete,
}: ProofOfDeliveryModalProps) {
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [photoLabel, setPhotoLabel] = useState<string>('');
  const [damagedCount, setDamagedCount] = useState<string>('0');
  const [receivedBy, setReceivedBy] = useState<string>(order.siteEngineerName);
  const [notes, setNotes] = useState<string>('');
  const [hasDrawnSignature, setHasDrawnSignature] = useState(false);
  const [signatureConfirmed, setSignatureConfirmed] = useState(false);
  const [formError, setFormError] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0F172A';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDrawnSignature(true);
    setSignatureConfirmed(true);
    setFormError('');
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnSignature(false);
    setSignatureConfirmed(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        setPhotoLabel(file.name);
        setFormError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSimulatePhoto = () => {
    setPhotoUrl(POD_SAMPLE_IMAGE_URL);
    setPhotoLabel(`unload_${order.id.toLowerCase()}.jpg`);
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedDamaged = Number.parseInt(damagedCount, 10);

    if (!photoUrl) {
      setFormError('Please capture or upload an unloading photo before confirming delivery.');
      return;
    }
    if (!receivedBy.trim()) {
      setFormError('Please enter the site receiver name.');
      return;
    }
    if (Number.isNaN(parsedDamaged) || parsedDamaged < 0 || parsedDamaged > order.quantity) {
      setFormError(`Damaged count must be between 0 and ${formatNumber(order.quantity)}.`);
      return;
    }
    if (!hasDrawnSignature && !signatureConfirmed) {
      setFormError('Please draw or confirm the e-signature below.');
      return;
    }

    const signatureDataUrl =
      hasDrawnSignature && canvasRef.current
        ? canvasRef.current.toDataURL('image/png')
        : null;

    onComplete(order.id, {
      photoUrl,
      photoLabel: photoLabel || `unload_${order.id.toLowerCase()}.jpg`,
      damagedCount: parsedDamaged,
      receivedBy: receivedBy.trim(),
      signatureDataUrl,
      signatureConfirmed: true,
      notes: notes.trim(),
      completedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pod-modal-title"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden animate-fade-up max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-orange-600 font-medium font-tabular">
              {order.id} · {formatNumber(order.quantity)} × {order.blockType}
            </p>
            <h2 id="pod-modal-title" className="text-xl font-bold text-slate-900 mt-0.5">
              Complete Delivery (POD)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
            aria-label="Close proof of delivery form"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Photo Upload / Simulation */}
          <div>
            <span className="block text-sm font-semibold text-slate-900 mb-2">
              1. Unloading Photo
            </span>
            {photoUrl ? (
              <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={photoUrl}
                  alt="Captured unloading proof"
                  referrerPolicy="no-referrer"
                  className="w-full h-44 object-cover"
                />
                <div className="px-3 py-2 bg-white border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-emerald-700 inline-flex items-center gap-1 truncate">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {photoLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoUrl('');
                      setPhotoLabel('');
                    }}
                    className="text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
                  >
                    Retake
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleSimulatePhoto}
                  className="min-h-[52px] px-4 py-3 rounded-lg border-2 border-dashed border-orange-300 bg-orange-50 hover:bg-orange-100 text-orange-700 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Simulate Site Photo</span>
                </button>
                <label className="min-h-[52px] px-4 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Receiver & Damaged count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="pod-received-by"
                className="block text-sm font-semibold text-slate-900 mb-1.5"
              >
                2. Received By
              </label>
              <input
                id="pod-received-by"
                type="text"
                value={receivedBy}
                onChange={(e) => {
                  setReceivedBy(e.target.value);
                  setFormError('');
                }}
                placeholder="Site engineer name"
                className="w-full min-h-[44px] px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="pod-damaged-count"
                className="block text-sm font-semibold text-slate-900 mb-1.5"
              >
                3. Damaged Block Count
              </label>
              <input
                id="pod-damaged-count"
                type="number"
                min={0}
                max={order.quantity}
                value={damagedCount}
                onChange={(e) => {
                  setDamagedCount(e.target.value);
                  setFormError('');
                }}
                className="w-full min-h-[44px] px-3 py-2 text-sm font-mono font-tabular border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Signature Pad */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-semibold text-slate-900">
                4. Site Engineer E-Signature
              </span>
              <button
                type="button"
                onClick={clearSignature}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                Clear
              </button>
            </div>
            <div className="relative rounded-lg border border-slate-300 bg-slate-50 overflow-hidden">
              {!hasDrawnSignature && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400 select-none"
                >
                  Draw signature here
                </span>
              )}
              <canvas
                ref={canvasRef}
                width={460}
                height={120}
                data-testid="signature-canvas"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="relative z-10 w-full h-28 touch-none cursor-crosshair block bg-transparent"
              />
            </div>
            <label className="mt-2.5 flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={signatureConfirmed}
                onChange={(e) => {
                  setSignatureConfirmed(e.target.checked);
                  setFormError('');
                }}
                className="mt-0.5 w-4 h-4 accent-orange-500 rounded"
              />
              <span>
                Confirm digital receipt of {formatNumber(order.quantity)} blocks on behalf of{' '}
                <strong>{order.customerName}</strong>
              </span>
            </label>
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="pod-notes"
              className="block text-sm font-semibold text-slate-900 mb-1.5"
            >
              Unloading Notes (Optional)
            </label>
            <textarea
              id="pod-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Stacked near Tower B gate, pallets intact."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-orange-500 focus:outline-none resize-none"
            />
          </div>

          {formError && (
            <p className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {formError}
            </p>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors cursor-pointer"
          >
            Confirm &amp; Mark Delivered
          </button>
        </div>
      </form>
    </div>
  );
}
