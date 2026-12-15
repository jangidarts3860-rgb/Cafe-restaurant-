import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, PanInfo, useDragControls } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  Bike,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Flame,
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Trash2,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { formatCustomizationSummary, useCafe } from '../context/CafeContext';
import { JHUNJHUNU_DELIVERY_ZONES, PREORDER_OPENING_SLOTS } from '../data/seedData';
import { OrderType, PaymentMethod } from '../types/cafe';
import {
  buildDeterministicQrMatrix,
  compressImageToWebP,
  copyTextSafely,
  isValidIndianPhone,
  MAX_COOKING_NOTE_LENGTH,
  normalizeIndianPhone,
  QUICK_INSTRUCTION_CHIPS,
  UI_COPY,
  useBodyScrollLock,
  useEscapeKey,
} from '../utils/edgeGuards';
import { buildUpiPaymentUri, formatINR } from '../utils/whatsapp';
import { FssaiMark, QuantityControl } from './DishVisual';

const CHECKOUT_DRAFT_KEY = 'brew_bite_checkout_draft_v1';

interface CheckoutDraft {
  paymentMethod?: PaymentMethod;
  upiPaidConfirmed?: boolean;
  upiUtr?: string;
  codChangeNote?: string;
  cookingNote?: string;
  pickupTime?: string;
}

function loadCheckoutDraft(): CheckoutDraft {
  try {
    const raw = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CheckoutDraft;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function CafeUpiQrGraphic({ upiUri, upiId }: { upiUri: string; upiId: string }) {
  const matrix = useMemo(() => buildDeterministicQrMatrix(upiUri), [upiUri]);
  const size = matrix.length;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-36 w-36 rounded-xl border border-[#EFECE6] bg-[#FFFFFF] p-2.5"
      role="img"
      aria-label={`Amount-locked Cafe UPI QR Code for ${upiId}`}
    >
      {matrix.map((row, r) =>
        row.split('').map((cell, c) =>
          cell === '1' ? (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width="0.95"
              height="0.95"
              rx="0.15"
              fill="#1E1611"
            />
          ) : null
        )
      )}
    </svg>
  );
}

const ORDER_TYPES: { id: OrderType; labelEn: string; labelHi: string; Icon: typeof Bike }[] = [
  { id: 'delivery', labelEn: 'Delivery', labelHi: 'डिलीवरी', Icon: Bike },
  { id: 'pickup', labelEn: 'Self-Pickup', labelHi: 'सेल्फ-पिकअप', Icon: Store },
  { id: 'dine_in', labelEn: 'Dine-in', labelHi: 'टेबल ऑर्डर', Icon: Utensils },
];

const PICKUP_SLOTS = ['In 15 mins', 'In 30 mins', 'In 45 mins'];
const COD_CHANGE_OPTIONS = ['Exact Cash', 'Need change for ₹500', 'Need change for ₹200'];

export function CheckoutPanel({ inDrawer = false }: { inDrawer?: boolean }) {
  const {
    menuItems,
    cartMap,
    cartItems,
    cartCount,
    cartSubtotal,
    cartDeliveryFee,
    cartGrandTotal,
    addToCart,
    incrementCartLine,
    decrementCartLine,
    clearCart,
    shopOpen,
    kitchenLoad,
    liveEtaLabel,
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    settings,
    locale,
    activeTableTag,
    orderType,
    setOrderType,
    nextOrderNumber,
    guestProfile,
    clearGuestProfile,
    placeOrder,
    pushToast,
  } = useCafe();

  const copy = UI_COPY[locale];
  const initialDraft = useMemo(() => loadCheckoutDraft(), []);

  const [customerName, setCustomerName] = useState(guestProfile.name);
  const [customerPhone, setCustomerPhone] = useState(guestProfile.phone);
  const [deliveryAddress, setDeliveryAddress] = useState(guestProfile.address);
  const [gpsMapsLink, setGpsMapsLink] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [pickupTime, setPickupTime] = useState(initialDraft.pickupTime || PICKUP_SLOTS[0]);
  const [preOrderSlot, setPreOrderSlot] = useState(PREORDER_OPENING_SLOTS[0]);
  const [splitFriends, setSplitFriends] = useState<number>(1);
  const [tableNumber, setTableNumber] = useState(activeTableTag || guestProfile.tableNumber);
  const [cookingNote, setCookingNote] = useState(initialDraft.cookingNote || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initialDraft.paymentMethod || 'cod'
  );
  const [upiPaidConfirmed, setUpiPaidConfirmed] = useState(Boolean(initialDraft.upiPaidConfirmed));
  const [upiUtr, setUpiUtr] = useState(initialDraft.upiUtr || '');
  const [paymentProofUrl, setPaymentProofUrl] = useState('');
  const [proofUploading, setProofUploading] = useState(false);
  const [codChangeNote, setCodChangeNote] = useState(
    initialDraft.codChangeNote || COD_CHANGE_OPTIONS[0]
  );
  const [restoredUpiDraft, setRestoredUpiDraft] = useState(
    Boolean(initialDraft.paymentMethod === 'upi_qr' && (initialDraft.upiPaidConfirmed || initialDraft.upiUtr))
  );
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const proofInputRef = useRef<HTMLInputElement | null>(null);

  const upcomingOrderRef = `ORD-${nextOrderNumber}`;
  const upiDeepLink = useMemo(
    () =>
      buildUpiPaymentUri({
        upiId: settings.upiId,
        payeeName: settings.shortName,
        amount: cartGrandTotal,
        orderRef: upcomingOrderRef,
      }),
    [cartGrandTotal, settings.shortName, settings.upiId, upcomingOrderRef]
  );

  // Auto-save checkout draft so switching to UPI app & browser reload never loses payment state
  useEffect(() => {
    try {
      const draft: CheckoutDraft = {
        paymentMethod,
        upiPaidConfirmed,
        upiUtr,
        codChangeNote,
        cookingNote,
        pickupTime,
      };
      sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore private browsing quota errors
    }
  }, [paymentMethod, upiPaidConfirmed, upiUtr, codChangeNote, cookingNote, pickupTime]);

  // Auto-fill Table Number when a customer scans a Table QR (`/?table=4`)
  useEffect(() => {
    if (activeTableTag) {
      setTableNumber(activeTableTag);
      setErrors((prev) => ({ ...prev, table: '' }));
    }
  }, [activeTableTag]);

  // Sync autofill when guestProfile loads
  useEffect(() => {
    if (!guestProfile.name && !guestProfile.phone && !guestProfile.address) {
      return;
    }
    if (!customerName && guestProfile.name) setCustomerName(guestProfile.name);
    if (!customerPhone && guestProfile.phone) setCustomerPhone(guestProfile.phone);
    if (!deliveryAddress && guestProfile.address) setDeliveryAddress(guestProfile.address);
    if (!tableNumber && guestProfile.tableNumber) setTableNumber(guestProfile.tableNumber);
  }, [guestProfile, customerName, customerPhone, deliveryAddress, tableNumber]);

  const remainingForFreeDelivery = Math.max(0, settings.freeDeliveryThreshold - cartSubtotal);
  const freeDeliveryProgress =
    settings.freeDeliveryThreshold > 0
      ? Math.min(100, Math.round((cartSubtotal / settings.freeDeliveryThreshold) * 100))
      : 100;

  // Smart In-Cart Free Delivery Upsell (Goal-Gradient Effect)
  const upsellCandidates = useMemo(() => {
    if (orderType !== 'delivery' || remainingForFreeDelivery <= 0) return [];
    return menuItems
      .filter((m) => m.isInStock && !cartMap[m.id] && m.price <= 189)
      .sort(
        (a, b) =>
          Math.abs(a.price - remainingForFreeDelivery) -
          Math.abs(b.price - remainingForFreeDelivery)
      )
      .slice(0, 3);
  }, [cartMap, menuItems, orderType, remainingForFreeDelivery]);

  const hasSavedGuestData = Boolean(
    guestProfile.name || guestProfile.phone || guestProfile.address
  );

  const quickChips = QUICK_INSTRUCTION_CHIPS[locale];

  const handleToggleInstructionChip = (chip: string) => {
    const parts = cookingNote
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    const existsIdx = parts.findIndex((p) => p.toLowerCase() === chip.toLowerCase());
    let nextParts: string[];
    if (existsIdx >= 0) {
      nextParts = parts.filter((_, idx) => idx !== existsIdx);
    } else {
      nextParts = [...parts, chip];
    }
    const joined = nextParts.join(', ').slice(0, MAX_COOKING_NOTE_LENGTH);
    setCookingNote(joined);
  };

  const handleOrderTypeChange = (nextType: OrderType) => {
    setOrderType(nextType);
    setErrors((prev) => ({
      ...prev,
      address: '',
      table: '',
    }));
  };

  const handlePaymentMethodChange = (nextMethod: PaymentMethod) => {
    setPaymentMethod(nextMethod);
    if (nextMethod === 'cod') {
      setErrors((prev) => ({ ...prev, upi: '' }));
    }
  };

  const handleCopyUpi = async () => {
    const ok = await copyTextSafely(settings.upiId);
    setCopiedUpi(true);
    pushToast(
      ok
        ? `Copied UPI ID: ${settings.upiId} — add note "${upcomingOrderRef}"`
        : `UPI ID: ${settings.upiId}`,
      'success'
    );
    window.setTimeout(() => setCopiedUpi(false), 2200);
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProofUploading(true);
    try {
      const result = await compressImageToWebP(file);
      setPaymentProofUrl(result.dataUrl);
      setUpiPaidConfirmed(true);
      setErrors((prev) => ({ ...prev, upi: '' }));
      pushToast(`Payment screenshot attached (${result.compressedKB} KB) for instant verification.`, 'success');
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Could not attach screenshot. Try another photo.',
        'warning'
      );
    } finally {
      setProofUploading(false);
      if (proofInputRef.current) proofInputRef.current.value = '';
    }
  };

  const handleSwitchUpiFailedToCash = () => {
    setPaymentMethod('cod');
    setUpiPaidConfirmed(false);
    setRestoredUpiDraft(false);
    setErrors((prev) => ({ ...prev, upi: '' }));
    pushToast(
      orderType === 'delivery'
        ? 'Switched to Cash on Delivery — your cart and details are intact.'
        : 'Switched to Pay at Counter — your cart and details are intact.',
      'info'
    );
  };

  const handleLocateGps = () => {
    if (gpsLoading) return;
    setGpsLoading(true);

    const applyFallbackPin = (note: string) => {
      setGpsMapsLink('https://maps.google.com/?q=28.1289,75.3995');
      if (!deliveryAddress.trim()) {
        setDeliveryAddress(`Near Mandawa Mod, Station Road, ${settings.city}`);
      }
      setErrors((prev) => ({ ...prev, address: '' }));
      setGpsLoading(false);
      pushToast(note, 'success');
    };

    if (!navigator.geolocation) {
      window.setTimeout(
        () => applyFallbackPin('Jhunjhunu landmark GPS pin attached — edit address if needed.'),
        300
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        setGpsMapsLink(`https://maps.google.com/?q=${lat},${lng}`);
        if (!deliveryAddress.trim()) {
          setDeliveryAddress(`Pinned Location (${lat}, ${lng}), ${settings.city}`);
        }
        setErrors((prev) => ({ ...prev, address: '' }));
        setGpsLoading(false);
        pushToast('Exact GPS pin attached for faster delivery!', 'success');
      },
      () => {
        applyFallbackPin(
          'GPS permission unavailable — attached Mandawa Mod demo pin (editable).'
        );
      },
      { timeout: 3000, maximumAge: 60000 }
    );
  };

  const handleClearSavedProfile = () => {
    clearGuestProfile();
    setCustomerName('');
    setCustomerPhone('');
    setDeliveryAddress('');
    setTableNumber(activeTableTag || '');
    setGpsMapsLink('');
  };

  const isOutOfDeliveryRange = orderType === 'delivery' && !selectedZone.inRange;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting || cartCount === 0) return;

    const nextErrors: Record<string, string> = {};

    if (isOutOfDeliveryRange) {
      nextErrors.address =
        'Selected locality is outside our 4 km delivery radius. Switch to Self-Pickup or choose a nearby area.';
    }

    if (customerName.trim().length < 2) {
      nextErrors.name = 'Enter your name (at least 2 letters) so the cafe knows who ordered.';
    }

    const cleanPhone = normalizeIndianPhone(customerPhone);
    if (!isValidIndianPhone(cleanPhone)) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6–9).';
    }

    if (orderType === 'delivery' && !isOutOfDeliveryRange && deliveryAddress.trim().length < 8) {
      nextErrors.address = `Add house/shop number and a nearby ${settings.city} landmark.`;
    }

    if (orderType === 'dine_in' && tableNumber.trim().length < 1) {
      nextErrors.table = 'Enter your table number (e.g., Table 4).';
    }

    if (paymentMethod === 'upi_qr' && !upiPaidConfirmed) {
      nextErrors.upi = `Please tick "I Have Paid ${formatINR(cartGrandTotal)}" after completing UPI payment, or switch to COD.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      pushToast('Please check the highlighted guest details above.', 'warning');
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setErrors({});

    const placed = placeOrder({
      orderType,
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      deliveryArea: orderType === 'delivery' ? selectedZone.label : undefined,
      deliveryAddress: orderType === 'delivery' ? deliveryAddress.trim() : undefined,
      gpsMapsLink: orderType === 'delivery' && gpsMapsLink ? gpsMapsLink : undefined,
      pickupTime: orderType === 'pickup' ? pickupTime : undefined,
      scheduledSlot: !shopOpen ? preOrderSlot : undefined,
      tableNumber: orderType === 'dine_in' ? tableNumber.trim() : undefined,
      cookingNote: cookingNote.trim().slice(0, MAX_COOKING_NOTE_LENGTH) || undefined,
      paymentMethod,
      upiPaidConfirmed: paymentMethod === 'upi_qr' ? upiPaidConfirmed : undefined,
      upiRefCode: paymentMethod === 'upi_qr' ? upcomingOrderRef : undefined,
      upiUtr: paymentMethod === 'upi_qr' && upiUtr.trim() ? upiUtr.trim() : undefined,
      paymentProofUrl: paymentMethod === 'upi_qr' && paymentProofUrl ? paymentProofUrl : undefined,
      codChangeNote:
        paymentMethod === 'cod'
          ? orderType === 'delivery'
            ? codChangeNote
            : 'Pay at Counter'
          : undefined,
    });

    if (placed) {
      setCookingNote('');
      setUpiPaidConfirmed(false);
      setUpiUtr('');
      setPaymentProofUrl('');
      setRestoredUpiDraft(false);
      try {
        sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
      } catch {
        // Ignore
      }
    }

    window.setTimeout(() => {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }, 600);
  };

  if (cartCount === 0) {
    return (
      <div
        className={`rounded-[20px] border border-[#EFECE6] bg-[#FFFFFF] p-6 text-center ${
          inDrawer ? 'mx-5 mb-5' : 'shadow-cafe-card'
        }`}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF7F2] text-[#6B574B]">
          <ShoppingBag className="h-5 w-5" />
        </div>
        <h3 className="font-display mt-3.5 text-lg font-bold text-[#1E1611]">
          {locale === 'hi' ? 'आपका कार्ट खाली है' : 'Your cart is empty'}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#6B574B]">
          Tap <span className="font-semibold text-[#D9531E]">+ {copy.add}</span> on any dish to build your order at counter menu prices.
        </p>
        <p className="mt-4 border-t border-[#EFECE6] pt-3 text-[11px] leading-relaxed text-[#6B574B]">
          Free local delivery above {formatINR(settings.freeDeliveryThreshold)} within 4 km · Current kitchen ETA:{' '}
          <strong className="font-mono-num text-[#1E1611]">{liveEtaLabel}</strong>
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`flex flex-col ${
        inDrawer
          ? 'min-h-0 flex-1'
          : 'max-h-[calc(100dvh-6.25rem)] overflow-hidden rounded-[20px] border border-[#EFECE6] bg-[#FFFFFF] shadow-cafe-card'
      }`}
    >
      {/* Header (Desktop Sidebar) */}
      {!inDrawer && (
        <div className="flex shrink-0 items-center justify-between border-b border-[#EFECE6] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1E1611]">
              {copy.yourOrder}
            </h2>
            <p className="text-xs text-[#6B574B] tabular-nums">
              {cartCount} {cartCount === 1 ? 'item' : 'items'} · Direct cafe pricing
            </p>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex h-10 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[#6B574B] transition-colors hover:bg-[#F2ECE3] hover:text-[#B91C1C] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      )}

      {/* Scrollable Checkout Body */}
      <div className={`min-h-0 flex-1 space-y-5 overflow-y-auto ${inDrawer ? 'px-5 pb-5 pt-4' : 'p-5'}`}>
        {/* Closed-Hours Pre-Order Slot Scheduler */}
        {!shopOpen ? (
          <div className="rounded-2xl border border-[#B45309]/25 bg-[#FEF3C7]/65 p-3.5">
            <div className="flex items-start gap-2 text-xs text-[#1E1611]">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
              <div>
                <p className="font-bold text-[#1E1611]">
                  Cafe is closed right now — Pre-Order open
                </p>
                <p className="mt-0.5 text-[11px] text-[#6B574B]">
                  Pick an opening kitchen slot below. We will start preparing right before your chosen time.
                </p>
              </div>
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
              {PREORDER_OPENING_SLOTS.map((slot) => {
                const active = preOrderSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setPreOrderSlot(slot)}
                    className={`h-10 rounded-xl border px-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#D9531E] bg-[#FFFFFF] text-[#BE4516]'
                        : 'border-[#DDD4C7] bg-[#FAF7F2] text-[#6B574B] hover:text-[#1E1611]'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Live Kitchen Load & Prep ETA Strip */
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              kitchenLoad === 'rush'
                ? 'border-[#B45309]/25 bg-[#FEF3C7]/60 text-[#B45309]'
                : 'border-[#EFECE6] bg-[#FAF7F2] text-[#6B574B]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-semibold">
              {kitchenLoad === 'rush' ? (
                <Flame className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
              ) : (
                <Clock3 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
              )}
              {kitchenLoad === 'rush' ? 'Peak Rush Kitchen' : 'Live Kitchen Prep'}
            </span>
            <span className="font-mono-num font-bold text-[#1E1611] tabular-nums">
              {liveEtaLabel}
            </span>
          </div>
        )}

        {/* Order Type Toggle (Sliding layoutId Segmented Control) */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#1E1611]">
            {copy.orderTypeLabel}
          </label>
          <div
            role="radiogroup"
            aria-label="Select order fulfillment type"
            className="grid grid-cols-3 gap-1 rounded-xl bg-[#F2ECE3] p-1"
          >
            {ORDER_TYPES.map(({ id, labelEn, labelHi, Icon }) => {
              const active = orderType === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleOrderTypeChange(id)}
                  className={`relative flex h-11 items-center justify-center gap-1.5 rounded-[10px] px-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    active ? 'text-[#1E1611]' : 'text-[#6B574B] hover:text-[#1E1611]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`order-type-pill-${inDrawer ? 'drawer' : 'sidebar'}`}
                      transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                      className="absolute inset-0 rounded-[10px] bg-[#FFFFFF] shadow-xs"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                  <span className="relative z-10">{locale === 'hi' ? labelHi : labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Free Delivery Progress Bar (GPU scaleX) + Smart In-Cart Upsell Strip */}
        {orderType === 'delivery' && settings.deliveryCharge > 0 && (
          <div className="rounded-xl border border-[#EFECE6] bg-[#FAF7F2] px-3.5 py-3">
            {remainingForFreeDelivery > 0 ? (
              <>
                <p className="text-xs font-medium text-[#1E1611]">
                  Add{' '}
                  <strong className="font-bold text-[#D9531E] tabular-nums">
                    {formatINR(remainingForFreeDelivery)}
                  </strong>{' '}
                  more to unlock <strong className="text-[#15803D]">FREE delivery</strong>
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: freeDeliveryProgress / 100 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="h-full w-full origin-left rounded-full bg-[#D9531E] will-change-transform"
                  />
                </div>

                {/* Smart In-Cart 1-Tap Upsell Strip */}
                {upsellCandidates.length > 0 && (
                  <div className="mt-3 border-t border-[#EFECE6] pt-2.5">
                    <p className="mb-2 text-[11px] font-semibold text-[#6B574B]">
                      Pair an add-on &amp; save {formatINR(settings.deliveryCharge)} on delivery:
                    </p>
                    <div className="scrollbar-none flex gap-2 overflow-x-auto pb-0.5">
                      {upsellCandidates.map((dish) => (
                        <motion.button
                          key={dish.id}
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => addToCart(dish.id)}
                          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-2.5 text-left text-[11px] font-semibold text-[#1E1611] transition-colors hover:border-[#D9531E] hover:bg-[#FDF3EF] cursor-pointer"
                        >
                          <FssaiMark isVeg={dish.isVeg} />
                          <span className="max-w-[110px] truncate">{dish.name}</span>
                          <span className="inline-flex items-center gap-0.5 font-mono-num text-[#D9531E] tabular-nums">
                            <Plus className="h-3 w-3" />
                            {formatINR(dish.price)}
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#15803D]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                FREE local delivery unlocked! (Saved {formatINR(settings.deliveryCharge)})
              </motion.p>
            )}
          </div>
        )}

        {/* Cart Items List (Animated Entry & Removal) */}
        <div className="divide-y divide-[#EFECE6] rounded-xl border border-[#EFECE6] bg-[#FAF7F2]/60 px-3.5">
          <AnimatePresence initial={false}>
            {cartItems.map((entry) => {
              const customSummary = formatCustomizationSummary(entry);
              return (
                <motion.div
                  key={entry.lineKey}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <FssaiMark isVeg={entry.item.isVeg} />
                      <p className="truncate text-sm font-semibold text-[#1E1611]">
                        {entry.item.name}
                      </p>
                    </div>
                    {customSummary && (
                      <p className="mt-0.5 line-clamp-2 text-[11px] font-medium text-[#D9531E]">
                        {customSummary}
                      </p>
                    )}
                    <p className="mt-0.5 text-xs text-[#6B574B] tabular-nums">
                      {formatINR(entry.unitPrice)} × {entry.quantity} ={' '}
                      <span className="font-semibold text-[#1E1611]">
                        {formatINR(entry.unitPrice * entry.quantity)}
                      </span>
                    </p>
                  </div>
                  <QuantityControl
                    quantity={entry.quantity}
                    isInStock={entry.item.isInStock}
                    shopOpen={shopOpen}
                    onAdd={() => incrementCartLine(entry.lineKey)}
                    onDecrement={() => decrementCartLine(entry.lineKey)}
                    compact
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Cooking Note + 1-Tap Quick Instruction Chips */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor={inDrawer ? 'drawer-note' : 'sidebar-note'}
              className="text-[11px] font-medium text-[#6B574B]"
            >
              Cooking / Cake Note (Optional)
            </label>
            <span className="font-mono-num text-[10px] text-[#877367] tabular-nums">
              {cookingNote.length}/{MAX_COOKING_NOTE_LENGTH}
            </span>
          </div>
          <input
            id={inDrawer ? 'drawer-note' : 'sidebar-note'}
            type="text"
            maxLength={MAX_COOKING_NOTE_LENGTH}
            value={cookingNote}
            onChange={(e) => setCookingNote(e.target.value.slice(0, MAX_COOKING_NOTE_LENGTH))}
            placeholder="e.g., less ice, extra spicy, Happy Birthday Rohan on cake"
            className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3.5 text-xs text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:outline-none focus:ring-2 focus:ring-[#D9531E]/15"
          />

          {/* 1-Tap Quick Instruction Chips (Recognition Over Recall) */}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {quickChips.map((chip) => {
              const selected = cookingNote.toLowerCase().includes(chip.toLowerCase());
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleToggleInstructionChip(chip)}
                  className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#D9531E] bg-[#FDF3EF] text-[#BE4516]'
                      : 'border-[#EFECE6] bg-[#FAF7F2] text-[#6B574B] hover:border-[#DDD4C7] hover:text-[#1E1611]'
                  }`}
                >
                  {selected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                  <span>{chip}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Field Guest Checkout Form */}
        <div className="space-y-3 border-t border-[#EFECE6] pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#1E1611]">{copy.guestDetailsTitle}</h3>
            {hasSavedGuestData ? (
              <button
                type="button"
                onClick={handleClearSavedProfile}
                className="text-[11px] font-semibold text-[#D9531E] hover:underline cursor-pointer"
              >
                Clear saved
              </button>
            ) : (
              <span className="text-[11px] text-[#6B574B]">Takes 30 sec</span>
            )}
          </div>

          {/* Field 1: Name */}
          <div>
            <label
              htmlFor={inDrawer ? 'drawer-name' : 'sidebar-name'}
              className="mb-1 block text-xs font-medium text-[#1E1611]"
            >
              Your Name <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id={inDrawer ? 'drawer-name' : 'sidebar-name'}
              type="text"
              maxLength={60}
              autoComplete="name"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="e.g., Rahul Sharma"
              className={`h-11 w-full rounded-xl border bg-[#FFFFFF] px-3.5 text-sm text-[#1E1611] placeholder:text-[#877367] focus:outline-none focus:ring-2 ${
                errors.name
                  ? 'border-[#B91C1C] focus:ring-[#B91C1C]/15'
                  : 'border-[#DDD4C7] focus:border-[#D9531E] focus:ring-[#D9531E]/15'
              }`}
            />
            {errors.name && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#B91C1C]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Field 2: 10-digit Mobile */}
          <div>
            <label
              htmlFor={inDrawer ? 'drawer-phone' : 'sidebar-phone'}
              className="mb-1 block text-xs font-medium text-[#1E1611]"
            >
              10-Digit Mobile Number <span className="text-[#B91C1C]">*</span>
            </label>
            <div className="relative flex items-center">
              <span className="pointer-events-none absolute left-3.5 font-mono-num text-sm font-semibold text-[#6B574B]">
                +91
              </span>
              <input
                id={inDrawer ? 'drawer-phone' : 'sidebar-phone'}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(normalizeIndianPhone(e.target.value));
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                }}
                placeholder="9876543210"
                className={`h-11 w-full rounded-xl border bg-[#FFFFFF] pl-12 pr-3.5 font-mono-num text-sm text-[#1E1611] placeholder:text-[#877367] focus:outline-none focus:ring-2 ${
                  errors.phone
                    ? 'border-[#B91C1C] focus:ring-[#B91C1C]/15'
                    : 'border-[#DDD4C7] focus:border-[#D9531E] focus:ring-[#D9531E]/15'
                }`}
              />
            </div>
            {errors.phone && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#B91C1C]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.phone}
              </p>
            )}
          </div>

          {/* Field 3: Dynamic Fulfillment Field */}
          {orderType === 'delivery' && (
            <div className="space-y-3">
              {/* Jhunjhunu 4 km Locality Selector */}
              <div>
                <label
                  htmlFor={inDrawer ? 'drawer-zone' : 'sidebar-zone'}
                  className="mb-1 block text-xs font-medium text-[#1E1611]"
                >
                  Jhunjhunu Locality (4 km Delivery Zone)
                </label>
                <select
                  id={inDrawer ? 'drawer-zone' : 'sidebar-zone'}
                  value={selectedZoneId}
                  onChange={(e) => {
                    setSelectedZoneId(e.target.value);
                    if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                  }}
                  className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1E1611] focus:border-[#D9531E] focus:outline-none focus:ring-2 focus:ring-[#D9531E]/15 cursor-pointer"
                >
                  {JHUNJHUNU_DELIVERY_ZONES.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.label} ({zone.distanceKm})
                    </option>
                  ))}
                </select>

                {isOutOfDeliveryRange && (
                  <div className="mt-2 rounded-xl border border-[#B91C1C]/25 bg-[#FEE2E2]/80 p-3 text-xs text-[#B91C1C]">
                    <p className="font-semibold">Outside our 4 km rider radius</p>
                    <p className="mt-0.5 text-[11px] text-[#1E1611]">
                      We currently deliver within 4 km of Mandawa Mod so food arrives hot. Switch to Self-Pickup with zero wait.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleOrderTypeChange('pickup')}
                      className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1E1611] px-3 text-[11px] font-semibold text-[#FAF7F2] hover:bg-[#2C1E16] cursor-pointer"
                    >
                      <Store className="h-3.5 w-3.5 text-[#F07447]" />
                      Switch to Self-Pickup
                    </button>
                  </div>
                )}
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label
                    htmlFor={inDrawer ? 'drawer-address' : 'sidebar-address'}
                    className="text-xs font-medium text-[#1E1611]"
                  >
                    Delivery Address &amp; Landmark <span className="text-[#B91C1C]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleLocateGps}
                    disabled={gpsLoading}
                    className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                      gpsMapsLink
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-[#FDF3EF] text-[#BE4516] hover:bg-[#FAE2D8]'
                    }`}
                  >
                    {gpsLoading ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Locating…
                      </>
                    ) : gpsMapsLink ? (
                      <>
                        <Check className="h-3 w-3" />
                        GPS Pin Attached
                      </>
                    ) : (
                      <>
                        <MapPin className="h-3 w-3" />
                        Use Current GPS Pin
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  id={inDrawer ? 'drawer-address' : 'sidebar-address'}
                  rows={2}
                  maxLength={180}
                  value={deliveryAddress}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                  }}
                  placeholder={`House/Shop No., Colony, Near ${selectedZone.label}, ${settings.city}`}
                  className={`w-full rounded-xl border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1E1611] placeholder:text-[#877367] focus:outline-none focus:ring-2 ${
                    errors.address
                      ? 'border-[#B91C1C] focus:ring-[#B91C1C]/15'
                      : 'border-[#DDD4C7] focus:border-[#D9531E] focus:ring-[#D9531E]/15'
                  }`}
                />
                {errors.address && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#B91C1C]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.address}
                  </p>
                )}
              </div>
            </div>
          )}

          {orderType === 'pickup' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#1E1611]">
                Preferred Pickup Time
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PICKUP_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setPickupTime(slot)}
                    className={`h-11 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      pickupTime === slot
                        ? 'border-[#D9531E] bg-[#FDF3EF] text-[#BE4516]'
                        : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#6B574B] hover:border-[#1E1611]/30'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          )}

          {orderType === 'dine_in' && (
            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor={inDrawer ? 'drawer-table' : 'sidebar-table'}
                  className="text-xs font-medium text-[#1E1611]"
                >
                  Table Number <span className="text-[#B91C1C]">*</span>
                </label>
                {activeTableTag && (
                  <span className="text-[11px] font-semibold text-[#15803D]">
                    Auto-filled from Table QR
                  </span>
                )}
              </div>
              <input
                id={inDrawer ? 'drawer-table' : 'sidebar-table'}
                type="text"
                maxLength={24}
                value={tableNumber}
                onChange={(e) => {
                  setTableNumber(e.target.value);
                  if (errors.table) setErrors((prev) => ({ ...prev, table: '' }));
                }}
                placeholder="e.g., Table 4"
                className={`h-11 w-full rounded-xl border bg-[#FFFFFF] px-3.5 text-sm text-[#1E1611] placeholder:text-[#877367] focus:outline-none focus:ring-2 ${
                  errors.table
                    ? 'border-[#B91C1C] focus:ring-[#B91C1C]/15'
                    : 'border-[#DDD4C7] focus:border-[#D9531E] focus:ring-[#D9531E]/15'
                }`}
              />
              {errors.table && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#B91C1C]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.table}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Payment Selection */}
        <div className="space-y-2.5 border-t border-[#EFECE6] pt-4">
          <p className="text-xs font-semibold text-[#1E1611]">{copy.paymentMethodLabel}</p>

          <div className="grid grid-cols-1 gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.99 }}
              onClick={() => handlePaymentMethodChange('cod')}
              className={`flex min-h-[54px] items-center justify-between rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                paymentMethod === 'cod'
                  ? 'border-[#D9531E] bg-[#FDF3EF]'
                  : 'border-[#DDD4C7] bg-[#FFFFFF] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Banknote
                  className={`h-4 w-4 ${
                    paymentMethod === 'cod' ? 'text-[#D9531E]' : 'text-[#6B574B]'
                  }`}
                />
                <span>
                  <span className="block text-sm font-semibold text-[#1E1611]">
                    {orderType === 'delivery' ? 'Cash on Delivery (COD)' : 'Pay at Counter'}
                  </span>
                  <span className="block text-[11px] text-[#6B574B]">
                    Pay by cash or UPI when you receive your order
                  </span>
                </span>
              </span>
              <span
                className={`h-4 w-4 rounded-full border-2 transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-[#D9531E] bg-[#D9531E]'
                    : 'border-[#CFC3B5]'
                }`}
              />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.99 }}
              onClick={() => handlePaymentMethodChange('upi_qr')}
              className={`flex min-h-[54px] items-center justify-between rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                paymentMethod === 'upi_qr'
                  ? 'border-[#D9531E] bg-[#FDF3EF]'
                  : 'border-[#DDD4C7] bg-[#FFFFFF] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <QrCode
                  className={`h-4 w-4 ${
                    paymentMethod === 'upi_qr' ? 'text-[#D9531E]' : 'text-[#6B574B]'
                  }`}
                />
                <span>
                  <span className="block text-sm font-semibold text-[#1E1611]">
                    Pay via UPI QR Code
                  </span>
                  <span className="block text-[11px] text-[#6B574B]">
                    GPay · PhonePe · Paytm direct to cafe
                  </span>
                </span>
              </span>
              <span
                className={`h-4 w-4 rounded-full border-2 ${
                  paymentMethod === 'upi_qr'
                    ? 'border-[#D9531E] bg-[#D9531E]'
                    : 'border-[#CFC3B5]'
                }`}
              />
            </motion.button>
          </div>

          {/* COD Cash Change Helper Chips (Delivery Only) */}
          <AnimatePresence initial={false}>
            {paymentMethod === 'cod' && orderType === 'delivery' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden"
              >
                <div className="rounded-xl border border-[#EFECE6] bg-[#FAF7F2] p-3">
                  <p className="text-[11px] font-semibold text-[#6B574B]">
                    Cash note for delivery rider (optional):
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {COD_CHANGE_OPTIONS.map((opt) => {
                      const active = codChangeNote === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setCodChangeNote(opt)}
                          className={`h-8 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'border-[#D9531E] bg-[#FDF3EF] text-[#BE4516]'
                              : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#6B574B] hover:text-[#1E1611]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Expandable Amount-Locked & Order-Tagged Cafe UPI QR Box */}
          <AnimatePresence initial={false}>
            {paymentMethod === 'upi_qr' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl border border-[#DDD4C7] bg-[#FAF7F2] p-4 space-y-3">
                  {restoredUpiDraft && (
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#DCFCE7] px-3 py-2 text-[11px] font-semibold text-[#15803D]">
                      <span>Resumed your UPI checkout safely — complete confirmation below.</span>
                      <button
                        type="button"
                        onClick={() => setRestoredUpiDraft(false)}
                        aria-label="Dismiss draft notice"
                        className="shrink-0 text-[#15803D] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="flex flex-col items-center text-center">
                    <CafeUpiQrGraphic upiUri={upiDeepLink} upiId={settings.upiId} />

                    <p className="mt-2.5 text-xs font-semibold text-[#1E1611]">
                      Exact Amount Locked:{' '}
                      <span className="font-mono-num font-bold text-[#D9531E] tabular-nums">
                        {formatINR(cartGrandTotal)}
                      </span>{' '}
                      · Ref{' '}
                      <span className="font-mono-num font-bold text-[#1E1611]">
                        {upcomingOrderRef}
                      </span>
                    </p>

                    {/* 1-Tap Direct UPI App Launch (Amount + Order Ref Pre-Filled) */}
                    <a
                      href={upiDeepLink}
                      className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#1E1611] px-4 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#2C1E16] whitespace-nowrap"
                    >
                      <Smartphone className="h-3.5 w-3.5 text-[#F07447]" />
                      Pay {formatINR(cartGrandTotal)} in GPay / PhonePe / Paytm
                    </a>

                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#EFECE6] bg-[#FFFFFF] px-2.5 py-1">
                      <span className="font-mono-num text-xs text-[#6B574B]">
                        {settings.upiId}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        aria-label="Copy UPI ID"
                        className="inline-flex h-7 items-center gap-1 text-[11px] font-semibold text-[#D9531E] hover:text-[#BE4516] cursor-pointer"
                      >
                        {copiedUpi ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copiedUpi ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  {/* Rush-Hour Fast Verification (Optional UTR / Payment Screenshot) */}
                  <div className="space-y-2.5 rounded-xl border border-[#EFECE6] bg-[#FFFFFF] p-3">
                    <div className="flex items-start gap-2">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                      <div className="min-w-0 text-[11px] leading-relaxed text-[#6B574B]">
                        <p className="font-semibold text-[#1E1611]">
                          Instant Counter Verification (Optional)
                        </p>
                        <p>
                          {cartGrandTotal >= 300 || orderType === 'delivery'
                            ? 'Recommended for faster rush-hour dispatch — add last 4/12 UTR digits or attach payment screenshot.'
                            : 'Helps our counter verify instantly during rush hours without waiting.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        maxLength={16}
                        value={upiUtr}
                        onChange={(e) =>
                          setUpiUtr(e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 16))
                        }
                        placeholder="UTR / Ref No. (optional)"
                        aria-label="UPI Transaction ID or UTR number"
                        className="h-10 min-w-0 rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-3 font-mono-num text-xs text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none sm:flex-1"
                      />

                      <input
                        ref={proofInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleProofUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => proofInputRef.current?.click()}
                        disabled={proofUploading}
                        className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1E1611] hover:border-[#D9531E] hover:text-[#BE4516] whitespace-nowrap cursor-pointer"
                      >
                        {proofUploading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5 text-[#D9531E]" />
                        )}
                        {paymentProofUrl ? 'Change Proof' : 'Attach Screenshot'}
                      </button>
                    </div>

                    {paymentProofUrl && (
                      <div className="flex items-center justify-between gap-2.5 rounded-xl border border-[#15803D]/25 bg-[#DCFCE7]/40 p-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={paymentProofUrl}
                            alt="Uploaded UPI payment screenshot proof"
                            referrerPolicy="no-referrer"
                            className="h-11 w-11 shrink-0 rounded-lg border border-[#EFECE6] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#15803D]">
                              Payment screenshot attached
                            </p>
                            <p className="text-[10px] text-[#6B574B]">
                              Visible directly on kitchen counter panel
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPaymentProofUrl('')}
                          aria-label="Remove payment screenshot"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFFFFF] text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={upiPaidConfirmed}
                      onChange={(e) => {
                        setUpiPaidConfirmed(e.target.checked);
                        if (errors.upi) setErrors((prev) => ({ ...prev, upi: '' }));
                      }}
                      className="h-4 w-4 rounded accent-[#15803D]"
                    />
                    <span className="text-xs font-semibold text-[#1E1611]">
                      I Have Paid {formatINR(cartGrandTotal)} via UPI
                    </span>
                    {upiPaidConfirmed && (
                      <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-[#15803D]" />
                    )}
                  </label>

                  {errors.upi && (
                    <p className="flex items-start gap-1 text-xs text-[#B91C1C]">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{errors.upi}</span>
                    </p>
                  )}

                  {/* Edge Case #3: Bank / UPI Server Down Instant Fallback */}
                  <div className="flex items-center justify-between gap-2 border-t border-[#EFECE6] pt-2.5">
                    <span className="text-[11px] text-[#6B574B]">UPI app failed or server down?</span>
                    <button
                      type="button"
                      onClick={handleSwitchUpiFailedToCash}
                      className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-[#D9531E] hover:bg-[#FDF3EF] whitespace-nowrap cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Switch to {orderType === 'delivery' ? 'COD' : 'Pay at Counter'}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bill Summary Breakdown + Group Split Calculator */}
        <div className="space-y-1.5 border-t border-[#EFECE6] pt-4 text-sm">
          <div className="flex items-center justify-between text-[#6B574B]">
            <span>{copy.itemTotal}</span>
            <span className="font-medium text-[#1E1611] tabular-nums">
              {formatINR(cartSubtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[#6B574B]">
            <span>{copy.appFees}</span>
            <span className="font-semibold text-[#15803D]">₹0 (Direct)</span>
          </div>
          <div className="flex items-center justify-between text-[#6B574B]">
            <span>
              {orderType === 'delivery' ? copy.deliveryChargeLabel : 'Pickup / Table Charge'}
            </span>
            {cartDeliveryFee > 0 ? (
              <span className="font-semibold text-[#1E1611] tabular-nums">
                {formatINR(cartDeliveryFee)}
              </span>
            ) : (
              <span className="font-semibold text-[#15803D]">FREE</span>
            )}
          </div>

          {/* College / Group Per-Person Split Calculator */}
          <div className="mt-3 rounded-xl border border-[#EFECE6] bg-[#FAF7F2] px-3 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6B574B]">
                <Users className="h-3.5 w-3.5 text-[#D9531E]" />
                Split bill with friends:
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setSplitFriends(count)}
                    className={`h-7 min-w-[28px] rounded-lg px-2 font-mono-num text-[11px] font-bold transition-colors cursor-pointer ${
                      splitFriends === count
                        ? 'bg-[#1E1611] text-[#FAF7F2]'
                        : 'border border-[#DDD4C7] bg-[#FFFFFF] text-[#6B574B] hover:text-[#1E1611]'
                    }`}
                  >
                    {count === 1 ? 'Off' : count}
                  </button>
                ))}
              </div>
            </div>
            <AnimatePresence initial={false}>
              {splitFriends > 1 && (
                <motion.p
                  key={`${splitFriends}-${cartGrandTotal}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="mt-1.5 font-mono-num text-xs font-bold text-[#1E1611] tabular-nums"
                >
                  {formatINR(Math.ceil(cartGrandTotal / splitFriends))} / person{' '}
                  <span className="font-sans text-[11px] font-normal text-[#6B574B]">
                    (split across {splitFriends} friends)
                  </span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Pinned Sticky Checkout Footer (Always Visible Without Scrolling) */}
      <div className="shrink-0 border-t border-[#EFECE6] bg-[#FFFFFF] px-5 py-3.5 shadow-[0_-6px_20px_rgba(30,22,17,0.06)]">
        <div className="mb-2.5 flex items-center justify-between text-sm font-bold text-[#1E1611]">
          <span>
            {copy.grandTotal}
            {!shopOpen && (
              <span className="ml-1.5 font-sans text-[11px] font-semibold text-[#B45309]">
                · {preOrderSlot}
              </span>
            )}
          </span>
          <motion.span
            key={cartGrandTotal}
            initial={{ scale: 1.08, opacity: 0.75 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 480, damping: 28 }}
            className="font-mono-num text-base tabular-nums"
          >
            {formatINR(cartGrandTotal)}
          </motion.span>
        </div>

        <motion.button
          type="submit"
          whileTap={!isOutOfDeliveryRange && !isSubmitting ? { scale: 0.98 } : undefined}
          disabled={isOutOfDeliveryRange || isSubmitting}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D9531E] px-5 text-sm font-semibold text-[#FFFFFF] shadow-cafe-float transition-colors hover:bg-[#BE4516] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] focus-visible:ring-offset-2 cursor-pointer"
        >
          <span>
            {isOutOfDeliveryRange
              ? 'Switch to Self-Pickup to Continue'
              : isSubmitting
                ? 'Logging Order…'
                : !shopOpen
                  ? `${copy.schedulePreOrder} · ${formatINR(cartGrandTotal)}`
                  : `${copy.placeOrder} · ${formatINR(cartGrandTotal)}`}
          </span>
          {!isOutOfDeliveryRange && !isSubmitting && <ArrowRight className="h-4 w-4" />}
        </motion.button>
      </div>
    </form>
  );
}

export function FloatingMobileCartBar() {
  const { cartCount, cartGrandTotal, setIsMobileCartOpen, locale } = useCafe();
  const copy = UI_COPY[locale];

  return (
    <AnimatePresence>
      {cartCount > 0 && (
        <motion.div
          initial={{ y: 96, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 96, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          className="fixed inset-x-0 bottom-3 z-30 px-4 lg:hidden"
        >
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsMobileCartOpen(true)}
            className="mx-auto flex h-14 w-full max-w-lg items-center justify-between rounded-2xl bg-[#1E1611] px-4 text-[#FAF7F2] shadow-cafe-float focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] cursor-pointer"
          >
            <div className="flex items-center gap-2.5 text-left">
              <motion.span
                key={cartCount}
                initial={{ scale: 1.25 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                className="flex h-8 min-w-[32px] items-center justify-center rounded-xl bg-[#FFFFFF]/15 px-2 text-xs font-bold tabular-nums"
              >
                {cartCount}
              </motion.span>
              <div>
                <p className="text-[11px] font-medium text-[#CFC3B5]">
                  {cartCount} {cartCount === 1 ? 'Item' : 'Items'} in Cart
                </p>
                <p className="text-sm font-bold text-[#FFFFFF] tabular-nums">
                  {formatINR(cartGrandTotal)}
                </p>
              </div>
            </div>

            <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#D9531E] px-3.5 text-xs font-semibold text-[#FFFFFF] whitespace-nowrap">
              {copy.viewCart}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function MobileCartDrawer() {
  const { isMobileCartOpen, setIsMobileCartOpen, cartCount, clearCart, locale } = useCafe();
  const copy = UI_COPY[locale];
  const dragControls = useDragControls();

  useBodyScrollLock(isMobileCartOpen);
  useEscapeKey(isMobileCartOpen, () => setIsMobileCartOpen(false));

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 450) {
      setIsMobileCartOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {isMobileCartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cart and Guest Checkout"
          className="fixed inset-0 z-40 flex items-end justify-center lg:hidden"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileCartOpen(false)}
            className="fixed inset-0 bg-[#1E1611]/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={handleDragEnd}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FAF7F2] shadow-cafe-sheet"
          >
            {/* Pull-down Drag Handle (isolated so touch scrolling inside checkout form stays native) */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex shrink-0 touch-none cursor-grab flex-col items-center pb-1 pt-2.5 active:cursor-grabbing"
            >
              <span className="h-1.5 w-11 rounded-full bg-[#CFC3B5]" />
            </div>

            <div className="flex shrink-0 items-center justify-between border-b border-[#EFECE6] px-5 py-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#1E1611]">
                  {copy.yourOrder}
                </h2>
                <p className="text-xs text-[#6B574B] tabular-nums">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'} · Direct Checkout
                </p>
              </div>
              <div className="flex items-center gap-2">
                {cartCount > 0 && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="inline-flex h-10 items-center rounded-lg px-2.5 text-xs font-semibold text-[#6B574B] hover:bg-[#F2ECE3] hover:text-[#B91C1C] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsMobileCartOpen(false)}
                  aria-label="Close checkout drawer"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F2ECE3] text-[#1E1611] hover:bg-[#ECE4D9] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <CheckoutPanel inDrawer />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
