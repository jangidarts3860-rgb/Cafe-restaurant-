import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BellOff,
  BellRing,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Copy,
  ExternalLink,
  Flame,
  FolderPlus,
  Image as ImageIcon,
  Images,
  Lock,
  LogOut,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Printer,
  QrCode,
  ReceiptText,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  Store,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext';
import {
  CafeSettings,
  MenuCategory,
  MenuItem,
  Order,
  OrderStatus,
  PaymentStatus,
} from '../types/cafe';
import { playCounterBellChime } from '../utils/billCanvas';
import {
  buildDeterministicQrMatrix,
  copyTextSafely,
  isValidIndianPhone,
  normalizeIndianPhone,
  useBodyScrollLock,
  useEscapeKey,
} from '../utils/edgeGuards';
import { formatINR, formatRelativeTime, getPaymentStatusLabel } from '../utils/whatsapp';
import { AdminDishModal } from './AdminDishModal';
import { AdminReceiptModal } from './AdminReceiptModal';
import { DishVisual, FssaiMark } from './DishVisual';

const ORDER_STATUSES: OrderStatus[] = [
  'New',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const CANCEL_REASONS = [
  'Item Out of Stock',
  'Customer Requested Cancel',
  'Payment Not Received',
  'Kitchen Rush / Delivery Unavailable',
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  New: 'bg-[#FDF3EF] text-[#BE4516] border-[#F4C1AE]',
  Preparing: 'bg-[#FEF3C7] text-[#B45309] border-[#B45309]/25',
  'Out for Delivery': 'bg-[#DBEAFE] text-[#1D4ED8] border-[#1D4ED8]/25',
  Delivered: 'bg-[#DCFCE7] text-[#15803D] border-[#15803D]/25',
  Cancelled: 'bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C]/25',
};

const PAYMENT_STYLE: Record<PaymentStatus, string> = {
  paid: 'bg-[#DCFCE7] text-[#15803D] border-[#15803D]/25',
  pending_verify: 'bg-[#FEF3C7] text-[#B45309] border-[#B45309]/25',
  unpaid: 'bg-[#DBEAFE] text-[#1D4ED8] border-[#1D4ED8]/25',
  disputed: 'bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C]/25',
  refund_pending: 'bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C]/25',
  refunded: 'bg-[#F2ECE3] text-[#6B574B] border-[#DDD4C7]',
};

const MAX_PIN_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

function getNextOrderAction(order: Order): { label: string; nextStatus: OrderStatus } | null {
  if (order.status === 'New') {
    return { label: 'Accept & Prepare', nextStatus: 'Preparing' };
  }
  if (order.status === 'Preparing') {
    return {
      label:
        order.orderType === 'delivery'
          ? 'Dispatch Delivery'
          : order.orderType === 'pickup'
            ? 'Ready for Pickup'
            : 'Serve to Table',
      nextStatus: 'Out for Delivery',
    };
  }
  if (order.status === 'Out for Delivery') {
    return { label: 'Mark Delivered', nextStatus: 'Delivered' };
  }
  return null;
}

export function AdminPanel() {
  const {
    navigate,
    shopOpen,
    setShopOpen,
    kitchenLoad,
    setKitchenLoad,
    settings,
    updateSettings,
    orders,
    updateOrderStatus,
    updateOrderPayment,
    cancelOrderWithReason,
    menuItems,
    categories,
    addCategory,
    renameCategory,
    deleteCategory,
    moveMenuItem,
    addMenuItem,
    updateMenuItem,
    toggleItemStock,
    deleteMenuItem,
    resetDemoData,
    pushToast,
  } = useCafe();

  // PIN Gate State
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutLeft, setLockoutLeft] = useState(0);
  const [pinShakeKey, setPinShakeKey] = useState(0);

  // Navigation & Filters
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'settings'>('orders');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Payment Due' | OrderStatus>('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCategoryFilter, setMenuCategoryFilter] = useState<'All' | MenuCategory>('All');
  const [menuStockFilter, setMenuStockFilter] = useState<'all' | 'in' | 'out'>('all');

  // Dynamic Category Manager & Inline Quick Price Edit
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [renamingCategory, setRenamingCategory] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [inlinePriceId, setInlinePriceId] = useState<string | null>(null);
  const [inlinePriceValue, setInlinePriceValue] = useState('');

  // Sound Alert Toggle (Zero WhatsApp Spam Rush Notification)
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevOrderCountRef = useRef(orders.length);

  // Dish Add / Edit Modal
  const [isDishModalOpen, setIsDishModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Confirmation Dialogs, Handover Gate, Cancel Reason & Print Modals
  const [pendingDeleteItem, setPendingDeleteItem] = useState<MenuItem | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [kotOrderId, setKotOrderId] = useState<string | null>(null);
  const [handoverGateOrder, setHandoverGateOrder] = useState<Order | null>(null);
  const [cancelDialogOrder, setCancelDialogOrder] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [proofPreviewOrder, setProofPreviewOrder] = useState<Order | null>(null);

  // Table QR Code Generator State
  const [selectedTableNumber, setSelectedTableNumber] = useState('4');
  const [copiedTableLink, setCopiedTableLink] = useState(false);
  const [printMode, setPrintMode] = useState<'none' | 'kot' | 'table_qr'>('none');

  // Store Settings Draft Form
  const [settingsDraft, setSettingsDraft] = useState<CafeSettings>(settings);
  const [settingsError, setSettingsError] = useState('');

  const kotOrder = useMemo(
    () => (kotOrderId ? orders.find((o) => o.id === kotOrderId) ?? null : null),
    [kotOrderId, orders]
  );

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  // PIN Lockout Countdown Timer
  useEffect(() => {
    if (lockoutLeft <= 0) return;
    const timer = window.setInterval(() => {
      setLockoutLeft((prev) => {
        if (prev <= 1) {
          setFailedAttempts(0);
          setPinError('');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutLeft]);

  useBodyScrollLock(
    Boolean(pendingDeleteItem) ||
      isResetConfirmOpen ||
      Boolean(handoverGateOrder) ||
      Boolean(cancelDialogOrder) ||
      Boolean(proofPreviewOrder)
  );
  useEscapeKey(Boolean(pendingDeleteItem), () => setPendingDeleteItem(null));
  useEscapeKey(isResetConfirmOpen, () => setIsResetConfirmOpen(false));
  useEscapeKey(Boolean(handoverGateOrder), () => setHandoverGateOrder(null));
  useEscapeKey(Boolean(cancelDialogOrder), () => setCancelDialogOrder(null));
  useEscapeKey(Boolean(proofPreviewOrder), () => setProofPreviewOrder(null));

  const verifyPin = (candidate: string) => {
    if (lockoutLeft > 0) return;
    if (candidate.trim() === settings.adminPin) {
      setUnlocked(true);
      setPinError('');
      setFailedAttempts(0);
      setPinInput('');
      pushToast('Owner Admin Console unlocked.', 'success');
      return;
    }

    const nextAttempts = failedAttempts + 1;
    setFailedAttempts(nextAttempts);
    setPinShakeKey((k) => k + 1);
    setPinInput('');

    if (nextAttempts >= MAX_PIN_ATTEMPTS) {
      setLockoutLeft(LOCKOUT_SECONDS);
      setPinError(
        `Too many incorrect attempts. Please wait ${LOCKOUT_SECONDS}s before trying again.`
      );
    } else {
      setPinError(
        `Incorrect PIN. ${MAX_PIN_ATTEMPTS - nextAttempts} ${
          MAX_PIN_ATTEMPTS - nextAttempts === 1 ? 'try' : 'tries'
        } remaining.`
      );
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyPin(pinInput);
  };

  // KPI Metrics (tabular-nums)
  const newOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'New').length,
    [orders]
  );

  const pendingPaymentsCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          (o.status !== 'Cancelled' &&
            (o.paymentStatus === 'pending_verify' ||
              o.paymentStatus === 'unpaid' ||
              o.paymentStatus === 'disputed')) ||
          o.paymentStatus === 'refund_pending'
      ).length,
    [orders]
  );

  // Rush-Hour Visual Tab Title + Optional Counter Chime when New Order Arrives
  useEffect(() => {
    const baseTitle = `${settings.name} — Owner Admin`;
    if (unlocked && newOrdersCount > 0) {
      document.title = `(${newOrdersCount}) New Order! · ${settings.shortName}`;
    } else if (unlocked) {
      document.title = baseTitle;
    }
    return () => {
      document.title = `${settings.name} — Direct Order`;
    };
  }, [newOrdersCount, settings.name, settings.shortName, unlocked]);

  useEffect(() => {
    if (unlocked && orders.length > prevOrderCountRef.current) {
      if (soundEnabled) {
        playCounterBellChime();
      }
      pushToast(`New order #ORD-${orders[0]?.orderNumber} arrived in kitchen queue!`, 'success');
    }
    prevOrderCountRef.current = orders.length;
  }, [orders, pushToast, soundEnabled, unlocked]);

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled'),
    [orders]
  );

  const totalRevenue = useMemo(
    () => activeOrders.reduce((sum, o) => sum + o.totalAmount, 0),
    [activeOrders]
  );

  const avgOrderValue = useMemo(
    () => (activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0),
    [activeOrders.length, totalRevenue]
  );

  const inStockCount = useMemo(
    () => menuItems.filter((m) => m.isInStock).length,
    [menuItems]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter === 'Payment Due') {
        const needsAttention =
          (o.status !== 'Cancelled' && o.paymentStatus !== 'paid') ||
          o.paymentStatus === 'refund_pending';
        if (!needsAttention) return false;
      } else if (statusFilter !== 'All' && o.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = `#ord-${o.orderNumber} ${o.orderNumber} ${o.customerName} ${o.customerPhone} ${o.upiUtr || ''} ${o.upiRefCode || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, orderSearch]);

  // Handover Payment Gate + Safe Cancel Intercept
  const requestOrderStatusChange = (order: Order, nextStatus: OrderStatus) => {
    if (nextStatus === 'Delivered' && order.paymentStatus !== 'paid') {
      setHandoverGateOrder(order);
      return;
    }
    if (nextStatus === 'Cancelled' && order.status !== 'Cancelled') {
      setCancelReason(
        order.paymentStatus === 'disputed' ? 'Payment Not Received' : CANCEL_REASONS[0]
      );
      setCancelDialogOrder(order);
      return;
    }
    updateOrderStatus(order.id, nextStatus);
  };

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (menuCategoryFilter !== 'All' && item.category !== menuCategoryFilter) return false;
      if (menuStockFilter === 'in' && !item.isInStock) return false;
      if (menuStockFilter === 'out' && item.isInStock) return false;
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [menuItems, menuSearch, menuCategoryFilter, menuStockFilter]);

  const cleanTableNum = selectedTableNumber.trim() || '1';
  const tableLabel = /^\d+$/.test(cleanTableNum) ? `Table ${cleanTableNum}` : cleanTableNum;
  const tableDeepLink = useMemo(() => {
    const origin =
      typeof window !== 'undefined' && window.location.origin !== 'null'
        ? window.location.origin
        : 'https://brewandbite-jhunjhunu.in';
    return `${origin}/?table=${encodeURIComponent(cleanTableNum)}`;
  }, [cleanTableNum]);
  const tableQrMatrix = useMemo(
    () => buildDeterministicQrMatrix(tableDeepLink),
    [tableDeepLink]
  );

  const handleCopyTableLink = async () => {
    const ok = await copyTextSafely(tableDeepLink);
    setCopiedTableLink(true);
    pushToast(ok ? `Copied ${tableLabel} QR link!` : tableDeepLink, ok ? 'success' : 'info');
    window.setTimeout(() => setCopiedTableLink(false), 2000);
  };

  const handlePrintKot = () => {
    setPrintMode('kot');
    window.setTimeout(() => {
      window.print();
      setPrintMode('none');
    }, 60);
  };

  const handlePrintTableTent = () => {
    setPrintMode('table_qr');
    window.setTimeout(() => {
      window.print();
      setPrintMode('none');
    }, 60);
  };

  const handleSaveDish = (payload: Omit<MenuItem, 'id'>, editingId: string | null) => {
    if (editingId) {
      updateMenuItem(editingId, payload);
    } else {
      addMenuItem(payload);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (settingsDraft.name.trim().length < 3) {
      setSettingsError('Cafe name must be at least 3 characters.');
      return;
    }
    const cleanCall = normalizeIndianPhone(settingsDraft.callNumber);
    if (!isValidIndianPhone(cleanCall)) {
      setSettingsError('Call number must be a valid 10-digit Indian mobile number.');
      return;
    }
    const cleanWa = settingsDraft.whatsappNumber.replace(/\D/g, '');
    if (cleanWa.length < 10 || cleanWa.length > 13) {
      setSettingsError('WhatsApp number must include country code (e.g., 919829012345).');
      return;
    }
    if (!settingsDraft.upiId.trim().includes('@')) {
      setSettingsError('Enter a valid UPI ID containing "@" (e.g., brewandbite.jjn@upi).');
      return;
    }
    const delCharge = Number(settingsDraft.deliveryCharge);
    const freeThreshold = Number(settingsDraft.freeDeliveryThreshold);
    if (!Number.isFinite(delCharge) || delCharge < 0 || delCharge > 500) {
      setSettingsError('Delivery charge must be between ₹0 and ₹500.');
      return;
    }
    if (!Number.isFinite(freeThreshold) || freeThreshold < 0 || freeThreshold > 5000) {
      setSettingsError('Free delivery threshold must be between ₹0 and ₹5,000.');
      return;
    }

    const cleanPin = settingsDraft.adminPin.replace(/\D/g, '');
    if (cleanPin.length !== 4) {
      setSettingsError('Owner Admin PIN must be exactly 4 digits.');
      return;
    }

    setSettingsError('');
    updateSettings({
      ...settingsDraft,
      name: settingsDraft.name.trim(),
      shortName: settingsDraft.shortName.trim() || settingsDraft.name.trim(),
      tagline: settingsDraft.tagline.trim() || settings.tagline,
      address: settingsDraft.address.trim() || settings.address,
      openingHours: settingsDraft.openingHours.trim() || settings.openingHours,
      callNumber: cleanCall,
      whatsappNumber: cleanWa.startsWith('91') ? cleanWa : `91${cleanWa}`,
      upiId: settingsDraft.upiId.trim(),
      fssai: settingsDraft.fssai.trim(),
      adminPin: cleanPin,
      deliveryCharge: Math.round(delCharge),
      freeDeliveryThreshold: Math.round(freeThreshold),
    });
  };

  const navItems: {
    id: 'orders' | 'menu' | 'settings';
    label: string;
    mobileLabel: string;
    Icon: typeof ClipboardList;
    count?: number;
    highlight?: boolean;
  }[] = [
    {
      id: 'orders',
      label: 'Live Orders',
      mobileLabel: 'Orders',
      Icon: ClipboardList,
      count: orders.length,
      highlight: newOrdersCount > 0,
    },
    {
      id: 'menu',
      label: 'Menu Manager',
      mobileLabel: 'Menu',
      Icon: UtensilsCrossed,
      count: menuItems.length,
    },
    {
      id: 'settings',
      label: 'Settings & Table QR',
      mobileLabel: 'Settings',
      Icon: Settings,
    },
  ];

  // PIN Gate Screen
  if (!unlocked) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#FAF7F2] px-4 py-10">
        <motion.div
          key={pinShakeKey}
          initial={pinShakeKey > 0 ? { x: -10 } : { opacity: 0, y: 12 }}
          animate={
            pinShakeKey > 0 ? { x: [0, -10, 10, -8, 8, -4, 0] } : { opacity: 1, y: 0 }
          }
          transition={{ duration: 0.35 }}
          className="w-full max-w-sm rounded-3xl border border-[#EFECE6] bg-[#FFFFFF] p-6 shadow-cafe-card sm:p-7"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF3EF] text-[#D9531E]">
              <Lock className="h-5 w-5" />
            </span>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#EFECE6] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1E1611] hover:bg-[#F2ECE3] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Storefront
            </button>
          </div>

          <h1
            className="font-display mt-5 text-2xl font-bold text-[#1E1611]"
            style={{ textWrap: 'balance' }}
          >
            Owner Admin Console
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#6B574B]">
            Enter the 4-digit owner PIN to manage live orders, multi-photo dishes, KOT bills, and table QR codes.
          </p>

          <form onSubmit={handlePinSubmit} className="mt-6 space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="admin-pin" className="text-xs font-semibold text-[#1E1611]">
                  4-Digit Owner PIN
                </label>
                <span className="text-[11px] font-medium text-[#6B574B]">
                  Authorized Staff Only
                </span>
              </div>
              <input
                id="admin-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                disabled={lockoutLeft > 0}
                value={pinInput}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                  setPinInput(val);
                  if (pinError) setPinError('');
                  if (val.length === 4 && val === settings.adminPin) {
                    verifyPin(val);
                  }
                }}
                placeholder="• • • •"
                className={`h-12 w-full rounded-xl border bg-[#FAF7F2] px-4 text-center font-mono-num text-xl font-bold tracking-[0.5em] text-[#1E1611] focus:outline-none focus:ring-2 disabled:opacity-50 ${
                  pinError
                    ? 'border-[#B91C1C] focus:ring-[#B91C1C]/15'
                    : 'border-[#DDD4C7] focus:border-[#D9531E] focus:ring-[#D9531E]/15'
                }`}
              />
              {pinError && (
                <p className="mt-2 flex items-start gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    {lockoutLeft > 0
                      ? `Too many wrong attempts. Try again in ${lockoutLeft}s.`
                      : pinError}
                  </span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={lockoutLeft > 0 || pinInput.length < 4}
              className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#1E1611] text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#2C1E16] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              {lockoutLeft > 0 ? `Locked (${lockoutLeft}s)` : 'Unlock Admin Panel'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  const activeSectionTitle =
    activeTab === 'orders'
      ? 'Live Kitchen Queue'
      : activeTab === 'menu'
        ? 'Menu & Multi-Photo Manager'
        : 'Store Settings & Table QR';

  return (
    <div className="flex min-h-dvh bg-[#FAF7F2]">
      {/* DESKTOP SIDEBAR (248px SaaS Workspace Navigation) */}
      <aside className="hidden w-[252px] shrink-0 flex-col justify-between border-r border-[#EFECE6] bg-[#FFFFFF] lg:flex lg:sticky lg:top-0 lg:h-dvh">
        <div className="p-5">
          <div className="flex items-center gap-2.5 border-b border-[#EFECE6] pb-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E1611] text-[#FAF7F2]">
              <Store className="h-5 w-5 text-[#F07447]" />
            </span>
            <div className="min-w-0">
              <p className="font-display truncate text-sm font-bold text-[#1E1611]">
                {settings.shortName}
              </p>
              <p className="text-[11px] font-medium text-[#6B574B]">Owner Workspace</p>
            </div>
          </div>

          <nav aria-label="Admin workspace sections" className="mt-5 space-y-1.5">
            {navItems.map(({ id, label, Icon, count, highlight }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`relative flex h-11 w-full items-center justify-between rounded-xl px-3.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'text-[#BE4516]'
                      : 'text-[#6B574B] hover:bg-[#FAF7F2] hover:text-[#1E1611]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-sidebar-active-bg"
                      transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#FDF3EF]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </span>
                  {typeof count === 'number' && (
                    <span
                      className={`relative z-10 font-mono-num text-xs font-bold tabular-nums ${
                        highlight ? 'text-[#D9531E]' : 'text-[#877367]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom Utilities */}
        <div className="space-y-1.5 border-t border-[#EFECE6] p-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold text-[#1E1611] transition-colors hover:bg-[#FAF7F2] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-[#D9531E]" />
            View Live Storefront
          </button>
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-medium text-[#6B574B] transition-colors hover:bg-[#FAF7F2] hover:text-[#1E1611] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </button>
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-medium text-[#6B574B] transition-colors hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Lock Console
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT VIEWPORT */}
      <div className="flex min-w-0 flex-1 flex-col pb-24 lg:pb-12">
        {/* Clean Single-Row Top Bar (Zero Wrapping on Mobile 360px+) */}
        <header className="sticky top-0 z-20 border-b border-[#EFECE6] bg-[#FFFFFF]/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            {/* Left Zone */}
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/')}
                aria-label="Back to customer storefront"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] text-[#1E1611] hover:bg-[#F2ECE3] lg:hidden cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display truncate text-base font-bold text-[#1E1611] sm:text-xl">
                  {activeSectionTitle}
                </h1>
                <p className="hidden text-xs text-[#6B574B] sm:block">
                  {settings.name} · Live browser sync active
                </p>
              </div>
            </div>

            {/* Right Zone: Chime Alert Toggle + Master Shop Switch + Contextual Action */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (next) {
                    playCounterBellChime();
                    pushToast('Counter bell sound enabled for incoming orders.', 'success');
                  } else {
                    pushToast('Counter bell muted — visual alerts stay active.', 'info');
                  }
                }}
                aria-label={soundEnabled ? 'Mute new order bell' : 'Enable new order bell'}
                title={soundEnabled ? 'Order bell ON (tap to mute)' : 'Order bell muted (tap to enable)'}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  soundEnabled
                    ? 'border-[#F4C1AE] bg-[#FDF3EF] text-[#D9531E]'
                    : 'border-[#EFECE6] bg-[#FAF7F2] text-[#877367]'
                }`}
              >
                {soundEnabled ? <BellRing className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
              </button>

              {/* 1-Tap Kitchen Load Toggle (Normal 15m vs Rush 35m) */}
              <button
                type="button"
                onClick={() => setKitchenLoad(kitchenLoad === 'normal' ? 'rush' : 'normal')}
                title="Switch kitchen prep ETA shown live to customers"
                className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer sm:px-3 ${
                  kitchenLoad === 'rush'
                    ? 'border-[#B45309]/30 bg-[#FEF3C7] text-[#B45309]'
                    : 'border-[#EFECE6] bg-[#FAF7F2] text-[#6B574B] hover:border-[#DDD4C7] hover:text-[#1E1611]'
                }`}
              >
                {kitchenLoad === 'rush' ? (
                  <Flame className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                ) : (
                  <Clock3 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                )}
                <span className="hidden sm:inline">
                  {kitchenLoad === 'rush' ? 'Rush · 35m' : 'Normal · 15m'}
                </span>
                <span className="sm:hidden">{kitchenLoad === 'rush' ? '35m' : '15m'}</span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={shopOpen}
                onClick={() => setShopOpen(!shopOpen)}
                className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  shopOpen
                    ? 'border-[#15803D]/30 bg-[#DCFCE7] text-[#15803D]'
                    : 'border-[#B91C1C]/30 bg-[#FEE2E2] text-[#B91C1C]'
                }`}
              >
                <span>{shopOpen ? 'Open' : 'Closed'}</span>
                <span
                  className={`relative inline-flex h-4 w-8 items-center rounded-full transition-colors ${
                    shopOpen ? 'bg-[#15803D]' : 'bg-[#B91C1C]'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-[#FFFFFF] transition-transform ${
                      shopOpen ? 'translate-x-4.5' : 'translate-x-0.5'
                    }`}
                  />
                </span>
              </button>

              {activeTab === 'menu' && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setIsDishModalOpen(true);
                  }}
                  className="hidden h-10 items-center gap-1.5 rounded-xl bg-[#D9531E] px-4 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#BE4516] whitespace-nowrap sm:inline-flex cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Dish
                </button>
              )}

              <button
                type="button"
                onClick={() => setUnlocked(false)}
                aria-label="Lock Admin Console"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EFECE6] bg-[#FAF7F2] text-[#6B574B] hover:bg-[#FEE2E2] hover:text-[#B91C1C] lg:hidden cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 pt-5 sm:px-6 sm:pt-6">
          {/* Responsive 4-KPI Strip (Live Spring Counter Feedback) */}
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <div className="min-w-0 rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-4">
              <p className="truncate text-xs font-medium text-[#6B574B]">New Orders</p>
              <motion.p
                key={`kpi-new-${newOrdersCount}`}
                initial={{ scale: 1.08, opacity: 0.75 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                className="mt-1 origin-left font-mono-num text-xl font-bold text-[#D9531E] tabular-nums sm:text-2xl"
              >
                {newOrdersCount}
              </motion.p>
            </div>
            <div className="min-w-0 rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-4">
              <p className="truncate text-xs font-medium text-[#6B574B]">Today’s Sales</p>
              <motion.p
                key={`kpi-rev-${totalRevenue}`}
                initial={{ scale: 1.06, opacity: 0.75 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                className="mt-1 origin-left font-mono-num text-xl font-bold text-[#1E1611] tabular-nums sm:text-2xl"
              >
                {formatINR(totalRevenue)}
              </motion.p>
            </div>
            <div className="min-w-0 rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-4">
              <p className="truncate text-xs font-medium text-[#6B574B]">Avg. Order</p>
              <p className="mt-1 font-mono-num text-xl font-bold text-[#1E1611] tabular-nums sm:text-2xl">
                {formatINR(avgOrderValue)}
              </p>
            </div>
            <div className="min-w-0 rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-4">
              <p className="truncate text-xs font-medium text-[#6B574B]">In-Stock Menu</p>
              <motion.p
                key={`kpi-stock-${inStockCount}`}
                initial={{ scale: 1.06, opacity: 0.75 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                className="mt-1 origin-left font-mono-num text-xl font-bold text-[#15803D] tabular-nums sm:text-2xl"
              >
                {inStockCount}/{menuItems.length}
              </motion.p>
            </div>
          </div>

          {/* ================= TAB 1: LIVE ORDERS ================= */}
          {activeTab === 'orders' && (
            <motion.div
              key="admin-tab-orders"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 space-y-4"
            >
              {/* Rush-Hour Visual Attention Bar (Replaces WhatsApp Order Spam) */}
              {(newOrdersCount > 0 || pendingPaymentsCount > 0) && (
                <div className="flex flex-col gap-2.5 rounded-2xl border border-[#F4C1AE] bg-[#FDF3EF] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#1E1611]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D9531E] text-[#FFFFFF]">
                      <BellRing className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-[#BE4516]">
                        {newOrdersCount > 0
                          ? `${newOrdersCount} new ${newOrdersCount === 1 ? 'order' : 'orders'} waiting for kitchen accept`
                          : 'All kitchen orders accepted'}
                      </p>
                      <p className="text-[11px] font-medium text-[#6B574B]">
                        {pendingPaymentsCount} {pendingPaymentsCount === 1 ? 'order has' : 'orders have'} payment check or cash collection due
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {newOrdersCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setStatusFilter('New')}
                        className="inline-flex h-9 items-center rounded-xl bg-[#D9531E] px-3 text-xs font-semibold text-[#FFFFFF] hover:bg-[#BE4516] whitespace-nowrap cursor-pointer"
                      >
                        Review New ({newOrdersCount})
                      </button>
                    )}
                    {pendingPaymentsCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setStatusFilter('Payment Due')}
                        className="inline-flex h-9 items-center rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1E1611] hover:border-[#D9531E] whitespace-nowrap cursor-pointer"
                      >
                        Payment Due ({pendingPaymentsCount})
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Filter & Search Toolbar */}
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="scrollbar-none -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-0.5 md:mx-0 md:px-0">
                  {(['All', 'Payment Due', ...ORDER_STATUSES] as const).map((status) => {
                    const active = statusFilter === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`h-10 shrink-0 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#1E1611] text-[#FAF7F2]'
                            : 'border border-[#EFECE6] bg-[#FFFFFF] text-[#6B574B] hover:border-[#DDD4C7] hover:text-[#1E1611]'
                        }`}
                      >
                        {status}
                        {status === 'Payment Due' && pendingPaymentsCount > 0
                          ? ` (${pendingPaymentsCount})`
                          : ''}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full md:w-64 shrink-0">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#877367]" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search #ORD, guest, UTR..."
                    aria-label="Search orders"
                    className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] pl-10 pr-3.5 text-sm text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:outline-none"
                  />
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] px-6 py-12 text-center">
                  <p className="font-display text-lg font-bold text-[#1E1611]">
                    No orders match this filter
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-[#6B574B]">
                    Clear your search filter or place a sample order from the storefront to see it appear live here.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('All');
                      setOrderSearch('');
                    }}
                    className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-[#1E1611] px-5 text-xs font-semibold text-[#FAF7F2] cursor-pointer"
                  >
                    Show All Orders
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => {
                    const nextAction = getNextOrderAction(order);
                    const isUnverifiedDeliveryGate =
                      nextAction?.nextStatus === 'Delivered' && order.paymentStatus !== 'paid';

                    return (
                      <article
                        key={order.id}
                        className={`overflow-hidden rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] ${
                          order.status === 'Cancelled' ? 'opacity-80' : ''
                        }`}
                      >
                        {/* Order Header Row */}
                        <div className="flex flex-col gap-3 border-b border-[#EFECE6] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                            <span className="font-mono-num text-sm font-bold text-[#1E1611]">
                              #ORD-{order.orderNumber}
                            </span>
                            <span aria-hidden="true" className="text-[#CFC3B5]">
                              ·
                            </span>
                            <span className="font-semibold text-[#1E1611]">
                              {order.orderType === 'delivery'
                                ? order.deliveryArea
                                  ? `Delivery · ${order.deliveryArea}`
                                  : 'Home Delivery'
                                : order.orderType === 'pickup'
                                  ? `Self-Pickup (${order.pickupTime || 'Soon'})`
                                  : `Dine-in (${order.tableNumber || 'Table'})`}
                            </span>
                            {order.scheduledSlot && (
                              <>
                                <span aria-hidden="true" className="text-[#CFC3B5]">
                                  ·
                                </span>
                                <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-semibold text-[#B45309]">
                                  PRE-ORDER: {order.scheduledSlot}
                                </span>
                              </>
                            )}
                            <span aria-hidden="true" className="text-[#CFC3B5]">
                              ·
                            </span>
                            <span className="text-[#6B574B]">
                              {formatRelativeTime(order.createdAt)}
                            </span>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <label htmlFor={`status-${order.id}`} className="sr-only">
                              Order status for {order.orderNumber}
                            </label>
                            <select
                              id={`status-${order.id}`}
                              value={order.status}
                              onChange={(e) =>
                                requestOrderStatusChange(order, e.target.value as OrderStatus)
                              }
                              className={`h-10 flex-1 rounded-xl border px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#D9531E] sm:flex-none cursor-pointer ${STATUS_STYLE[order.status]}`}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option
                                  key={st}
                                  value={st}
                                  className="bg-[#FFFFFF] text-[#1E1611]"
                                >
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Customer & Kitchen Ticket Split */}
                        <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-12">
                          <div className="min-w-0 md:col-span-5 space-y-2.5">
                            <div>
                              <p className="text-sm font-bold text-[#1E1611]">
                                {order.customerName}
                              </p>
                              {order.deliveryAddress && (
                                <p className="mt-1 break-words text-xs leading-relaxed text-[#6B574B]">
                                  {order.deliveryArea ? `${order.deliveryArea} — ` : ''}
                                  {order.deliveryAddress}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={`tel:+91${order.customerPhone}`}
                                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-3 font-mono-num text-xs font-semibold text-[#1E1611] hover:bg-[#F2ECE3] whitespace-nowrap"
                              >
                                <Phone className="h-3.5 w-3.5 text-[#D9531E]" />
                                +91 {order.customerPhone}
                              </a>
                              {order.gpsMapsLink && (
                                <a
                                  href={order.gpsMapsLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#DCFCE7] px-3 text-xs font-semibold text-[#15803D] whitespace-nowrap"
                                >
                                  <MapPin className="h-3.5 w-3.5" />
                                  GPS Pin
                                </a>
                              )}
                            </div>

                            {/* Payment Reference, UTR, COD Change & Screenshot Proof */}
                            <div className="rounded-xl border border-[#EFECE6] bg-[#FAF7F2] p-3 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${PAYMENT_STYLE[order.paymentStatus]}`}
                                >
                                  {order.paymentStatus === 'paid' ? (
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                  ) : order.paymentStatus === 'disputed' ||
                                    order.paymentStatus === 'refund_pending' ? (
                                    <ShieldAlert className="h-3.5 w-3.5" />
                                  ) : (
                                    <AlertTriangle className="h-3.5 w-3.5" />
                                  )}
                                  {getPaymentStatusLabel(order.paymentStatus, order.paymentMethod)}
                                </span>

                                <span className="font-mono-num text-xs font-bold text-[#1E1611] tabular-nums">
                                  {formatINR(order.totalAmount)}
                                </span>
                              </div>

                              {(order.upiRefCode || order.upiUtr || order.codChangeNote) && (
                                <p className="font-mono-num text-[11px] text-[#6B574B] break-all">
                                  {order.upiRefCode ? `Ref: ${order.upiRefCode}` : ''}
                                  {order.upiUtr ? ` · UTR: ${order.upiUtr}` : ''}
                                  {order.codChangeNote ? order.codChangeNote : ''}
                                </p>
                              )}

                              {order.cancelReason && (
                                <p className="text-[11px] font-medium text-[#B91C1C]">
                                  Cancelled: {order.cancelReason}
                                </p>
                              )}

                              {/* Rush-Hour Visual Payment Proof Thumbnail */}
                              {order.paymentProofUrl && (
                                <button
                                  type="button"
                                  onClick={() => setProofPreviewOrder(order)}
                                  className="flex w-full items-center gap-2.5 rounded-lg border border-[#DDD4C7] bg-[#FFFFFF] p-1.5 text-left transition-colors hover:border-[#D9531E] cursor-pointer"
                                >
                                  <img
                                    src={order.paymentProofUrl}
                                    alt={`Payment screenshot for order ${order.orderNumber}`}
                                    referrerPolicy="no-referrer"
                                    className="h-10 w-10 shrink-0 rounded-md object-cover"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-[11px] font-semibold text-[#1E1611]">
                                      Payment Proof Attached
                                    </p>
                                    <p className="text-[10px] text-[#D9531E]">
                                      Tap to zoom screenshot
                                    </p>
                                  </div>
                                  <ImageIcon className="mr-1 h-4 w-4 shrink-0 text-[#877367]" />
                                </button>
                              )}

                              {/* 1-Tap Counter Payment Verification Actions */}
                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                {order.paymentStatus === 'refund_pending' && (
                                  <button
                                    type="button"
                                    onClick={() => updateOrderPayment(order.id, 'refunded')}
                                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#15803D] px-3 text-[11px] font-semibold text-[#FFFFFF] hover:opacity-92 whitespace-nowrap cursor-pointer"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Mark Refunded
                                  </button>
                                )}

                                {order.status !== 'Cancelled' &&
                                  order.paymentStatus !== 'paid' && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => updateOrderPayment(order.id, 'paid')}
                                        className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#15803D] px-3 text-[11px] font-semibold text-[#FFFFFF] hover:opacity-92 whitespace-nowrap cursor-pointer"
                                      >
                                        <Check className="h-3.5 w-3.5" />
                                        {order.paymentMethod === 'upi_qr'
                                          ? 'Verify UPI Paid'
                                          : 'Mark Cash Paid'}
                                      </button>
                                      {order.paymentMethod === 'upi_qr' &&
                                        order.paymentStatus !== 'disputed' && (
                                          <button
                                            type="button"
                                            onClick={() => updateOrderPayment(order.id, 'disputed')}
                                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#B91C1C]/30 bg-[#FFFFFF] px-2.5 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] whitespace-nowrap cursor-pointer"
                                          >
                                            Not Received
                                          </button>
                                        )}
                                    </>
                                  )}

                                {order.status !== 'Cancelled' &&
                                  order.paymentStatus === 'paid' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateOrderPayment(
                                          order.id,
                                          order.paymentMethod === 'upi_qr'
                                            ? 'pending_verify'
                                            : 'unpaid'
                                        )
                                      }
                                      className="inline-flex h-8 items-center rounded-lg px-2 text-[11px] font-medium text-[#6B574B] hover:bg-[#F2ECE3] hover:text-[#1E1611] cursor-pointer"
                                    >
                                      Undo Paid
                                    </button>
                                  )}
                              </div>
                            </div>
                          </div>

                          <div className="min-w-0 rounded-xl bg-[#FAF7F2] p-3.5 md:col-span-7">
                            <ul className="space-y-2 text-xs text-[#1E1611]">
                              {order.items.map((item, idx) => (
                                <li key={`${order.id}-${idx}`} className="min-w-0">
                                  <div className="flex items-start justify-between gap-3">
                                    <span className="min-w-0 break-words leading-snug">
                                      <strong className="font-mono-num">{item.qty}×</strong>{' '}
                                      {item.name}
                                    </span>
                                    <span className="shrink-0 font-mono-num font-semibold tabular-nums">
                                      {formatINR(item.price * item.qty)}
                                    </span>
                                  </div>
                                  {item.customizationSummary && (
                                    <p className="mt-0.5 pl-4 text-[11px] font-medium text-[#D9531E]">
                                      ↳ {item.customizationSummary}
                                    </p>
                                  )}
                                </li>
                              ))}
                            </ul>

                            {order.deliveryFee > 0 && (
                              <div className="mt-2 flex items-center justify-between border-t border-[#EFECE6] pt-2 text-[11px] text-[#6B574B]">
                                <span>Delivery Charge</span>
                                <span className="font-mono-num tabular-nums">
                                  {formatINR(order.deliveryFee)}
                                </span>
                              </div>
                            )}

                            {order.cookingNote && (
                              <p className="mt-2.5 rounded-lg bg-[#FEF3C7] px-3 py-2 text-xs font-medium text-[#B45309]">
                                Kitchen Note: {order.cookingNote}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Order Action Footer */}
                        <div className="flex flex-col gap-2.5 border-t border-[#EFECE6] bg-[#FAF7F2]/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setKotOrderId(order.id)}
                              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3.5 text-xs font-semibold text-[#1E1611] transition-colors hover:border-[#D9531E] hover:text-[#BE4516] whitespace-nowrap sm:flex-none cursor-pointer"
                            >
                              <ReceiptText className="h-3.5 w-3.5 text-[#D9531E]" />
                              KOT &amp; Bill / WhatsApp
                            </button>

                            {order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                              <button
                                type="button"
                                onClick={() => requestOrderStatusChange(order, 'Cancelled')}
                                className="inline-flex h-10 items-center justify-center rounded-xl border border-[#EFECE6] bg-[#FFFFFF] px-3 text-xs font-medium text-[#6B574B] hover:border-[#B91C1C]/30 hover:bg-[#FEE2E2] hover:text-[#B91C1C] whitespace-nowrap cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </div>

                          {nextAction && (
                            <button
                              type="button"
                              onClick={() =>
                                requestOrderStatusChange(order, nextAction.nextStatus)
                              }
                              className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer ${
                                isUnverifiedDeliveryGate
                                  ? 'bg-[#1E1611] hover:bg-[#2C1E16]'
                                  : 'bg-[#D9531E] hover:bg-[#BE4516]'
                              }`}
                            >
                              <span>
                                {isUnverifiedDeliveryGate
                                  ? 'Verify Payment & Deliver'
                                  : nextAction.label}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ================= TAB 2: MENU MANAGER ================= */}
          {activeTab === 'menu' && (
            <motion.div
              key="admin-tab-menu"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 space-y-4"
            >
              {/* Search + Add CTA + Stock Filter */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-md">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#877367]" />
                  <input
                    type="search"
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    placeholder="Search dishes by name or description..."
                    aria-label="Search admin menu items"
                    className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] pl-10 pr-4 text-sm text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex h-11 items-center rounded-xl bg-[#F2ECE3] p-1">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'in', label: 'In Stock' },
                        { id: 'out', label: 'Out' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setMenuStockFilter(opt.id)}
                        className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          menuStockFilter === opt.id
                            ? 'bg-[#FFFFFF] text-[#1E1611] shadow-xs'
                            : 'text-[#6B574B] hover:text-[#1E1611]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-expanded={showCategoryManager}
                    onClick={() => setShowCategoryManager((prev) => !prev)}
                    className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      showCategoryManager
                        ? 'border-[#1E1611] bg-[#1E1611] text-[#FAF7F2]'
                        : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#1E1611] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <FolderPlus className="h-4 w-4" />
                    <span>Categories ({categories.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null);
                      setIsDishModalOpen(true);
                    }}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#D9531E] px-4 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#BE4516] whitespace-nowrap sm:flex-none cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add Dish
                  </button>
                </div>
              </div>

              {/* Collapsible Dynamic Categories Manager */}
              <AnimatePresence initial={false}>
                {showCategoryManager && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="rounded-2xl border border-[#DDD4C7] bg-[#FFFFFF] p-4 shadow-cafe-card"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE6] pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#1E1611]">
                          Manage Menu Categories
                        </h3>
                        <p className="text-xs text-[#6B574B]">
                          Create custom sections (e.g. Shakes, Momos, Combos), rename, or remove empty categories.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCategoryManager(false);
                          setRenamingCategory(null);
                        }}
                        aria-label="Close category manager"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2ECE3] text-[#1E1611] hover:bg-[#ECE4D9] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Add New Category Row */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (addCategory(newCategoryName)) {
                          setNewCategoryName('');
                        }
                      }}
                      className="mt-3 flex gap-2"
                    >
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        maxLength={32}
                        placeholder="New category name (e.g. Thick Shakes, Momos, Sandwiches)"
                        aria-label="New menu category name"
                        className="h-11 flex-1 rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-3.5 text-sm text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-[#1E1611] px-4 text-xs font-semibold text-[#FAF7F2] hover:bg-[#2C1E16] cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        Add
                      </button>
                    </form>

                    {/* Existing Categories List */}
                    <ul className="mt-3 divide-y divide-[#EFECE6] rounded-xl border border-[#EFECE6] bg-[#FAF7F2]/60">
                      {categories.map((cat) => {
                        const dishCount = menuItems.filter((m) => m.category === cat).length;
                        const isRenaming = renamingCategory === cat;
                        const canDelete = dishCount === 0 && categories.length > 1;

                        return (
                          <li
                            key={cat}
                            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
                          >
                            {isRenaming ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  const trimmed = renameDraft.trim().replace(/\s+/g, ' ');
                                  if (renameCategory(cat, trimmed)) {
                                    if (menuCategoryFilter === cat) {
                                      setMenuCategoryFilter(trimmed);
                                    }
                                    setRenamingCategory(null);
                                  }
                                }}
                                className="flex flex-1 items-center gap-2"
                              >
                                <input
                                  type="text"
                                  value={renameDraft}
                                  onChange={(e) => setRenameDraft(e.target.value)}
                                  maxLength={32}
                                  autoFocus
                                  aria-label={`Rename category ${cat}`}
                                  className="h-9 flex-1 rounded-lg border border-[#D9531E] bg-[#FFFFFF] px-2.5 text-xs font-semibold text-[#1E1611] focus:outline-none"
                                />
                                <button
                                  type="submit"
                                  aria-label="Save category rename"
                                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#15803D] text-[#FFFFFF] cursor-pointer"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRenamingCategory(null)}
                                  aria-label="Cancel category rename"
                                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2ECE3] text-[#1E1611] cursor-pointer"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </form>
                            ) : (
                              <>
                                <div className="min-w-0 flex-1">
                                  <span className="text-xs font-bold text-[#1E1611]">{cat}</span>
                                  <span className="ml-2 font-mono-num text-[11px] text-[#6B574B] tabular-nums">
                                    {dishCount} {dishCount === 1 ? 'dish' : 'dishes'}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRenamingCategory(cat);
                                      setRenameDraft(cat);
                                    }}
                                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DDD4C7] bg-[#FFFFFF] px-2.5 text-[11px] font-semibold text-[#1E1611] hover:border-[#D9531E] hover:text-[#BE4516] cursor-pointer"
                                  >
                                    <Pencil className="h-3 w-3" />
                                    Rename
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!canDelete}
                                    onClick={() => {
                                      if (deleteCategory(cat) && menuCategoryFilter === cat) {
                                        setMenuCategoryFilter('All');
                                      }
                                    }}
                                    title={
                                      dishCount > 0
                                        ? `Move or delete ${dishCount} dish(es) first`
                                        : categories.length <= 1
                                          ? 'At least 1 category required'
                                          : `Delete ${cat}`
                                    }
                                    aria-label={`Delete category ${cat}`}
                                    className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                                      canDelete
                                        ? 'border-[#EFECE6] bg-[#FFFFFF] text-[#6B574B] hover:border-[#B91C1C]/30 hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer'
                                        : 'cursor-not-allowed border-[#EFECE6] bg-[#F2ECE3]/60 text-[#CFC3B5]'
                                    }`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Category Filter Strip */}
              <div className="scrollbar-none -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0">
                {(['All', ...categories] as const).map((cat) => {
                  const active = menuCategoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setMenuCategoryFilter(cat)}
                      className={`h-10 shrink-0 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#1E1611] text-[#FAF7F2]'
                          : 'border border-[#EFECE6] bg-[#FFFFFF] text-[#6B574B] hover:border-[#DDD4C7] hover:text-[#1E1611]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Clean Responsive Menu List */}
              {filteredMenu.length === 0 ? (
                <div className="rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] px-6 py-12 text-center">
                  <p className="font-display text-lg font-bold text-[#1E1611]">
                    No dishes match your filter
                  </p>
                  <p className="mt-1 text-sm text-[#6B574B]">
                    Reset category/stock filters or add a new dish with multiple photos.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuSearch('');
                      setMenuCategoryFilter('All');
                      setMenuStockFilter('all');
                    }}
                    className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-[#1E1611] px-5 text-xs font-semibold text-[#FAF7F2] cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#EFECE6] overflow-hidden rounded-2xl border border-[#EFECE6] bg-[#FFFFFF]">
                  {filteredMenu.map((item, idx) => {
                    const photoCount =
                      item.images && item.images.length > 0
                        ? item.images.length
                        : item.imageUrl
                          ? 1
                          : 0;
                    const visibleIds = filteredMenu.map((m) => m.id);
                    const isEditingPrice = inlinePriceId === item.id;
                    const hasCustomOptions = Boolean(
                      (item.customVariants && item.customVariants.length > 0) ||
                        (item.customAddons && item.customAddons.length > 0)
                    );

                    const commitInlinePrice = () => {
                      const parsed = Math.round(Number(inlinePriceValue));
                      if (!Number.isFinite(parsed) || parsed < 1 || parsed > 50000) {
                        pushToast('Enter a valid price between ₹1 and ₹50,000.', 'warning');
                        return;
                      }
                      if (parsed !== item.price) {
                        updateMenuItem(item.id, { price: parsed });
                      }
                      setInlinePriceId(null);
                    };

                    return (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        {/* Dish Info */}
                        <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
                          <DishVisual item={item} size="thumb" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start gap-1.5 sm:items-center">
                              <span className="mt-0.5 sm:mt-0">
                                <FssaiMark isVeg={item.isVeg} />
                              </span>
                              <p className="line-clamp-2 text-sm font-bold leading-snug text-[#1E1611] sm:truncate">
                                {item.name}
                              </p>
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[#6B574B]">
                              <span>{item.category}</span>
                              <span aria-hidden="true" className="text-[#CFC3B5]">
                                ·
                              </span>

                              {/* Inline Quick Price Edit */}
                              {isEditingPrice ? (
                                <span className="inline-flex items-center gap-1">
                                  <span className="font-mono-num text-xs font-bold text-[#1E1611]">
                                    ₹
                                  </span>
                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    min={1}
                                    max={50000}
                                    value={inlinePriceValue}
                                    onChange={(e) => setInlinePriceValue(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        commitInlinePrice();
                                      } else if (e.key === 'Escape') {
                                        setInlinePriceId(null);
                                      }
                                    }}
                                    autoFocus
                                    aria-label={`Quick edit price for ${item.name}`}
                                    className="font-mono-num h-7 w-18 rounded-md border border-[#D9531E] bg-[#FFFFFF] px-1.5 text-xs font-bold text-[#1E1611] focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={commitInlinePrice}
                                    aria-label="Save price"
                                    className="flex h-7 w-7 items-center justify-center rounded-md bg-[#15803D] text-[#FFFFFF] cursor-pointer"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setInlinePriceId(null)}
                                    aria-label="Cancel price edit"
                                    className="flex h-7 w-7 items-center justify-center rounded-md bg-[#F2ECE3] text-[#1E1611] cursor-pointer"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInlinePriceId(item.id);
                                    setInlinePriceValue(String(item.price));
                                  }}
                                  title="Tap for quick price edit"
                                  aria-label={`Quick edit price for ${item.name}, currently ${formatINR(item.price)}`}
                                  className="group/price inline-flex items-center gap-1 rounded-md border border-dashed border-[#DDD4C7] bg-[#FAF7F2] px-1.5 py-0.5 font-mono-num text-xs font-bold text-[#1E1611] tabular-nums transition-colors hover:border-[#D9531E] hover:bg-[#FDF3EF] hover:text-[#BE4516] cursor-pointer"
                                >
                                  <span>{formatINR(item.price)}</span>
                                  <Pencil className="h-2.5 w-2.5 text-[#877367] group-hover/price:text-[#BE4516]" />
                                </button>
                              )}

                              <span aria-hidden="true" className="text-[#CFC3B5]">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Images className="h-3 w-3 text-[#877367]" />
                                {photoCount} {photoCount === 1 ? 'photo' : 'photos'}
                              </span>

                              {item.isBestseller && (
                                <>
                                  <span aria-hidden="true" className="text-[#CFC3B5]">
                                    ·
                                  </span>
                                  <span className="font-semibold text-[#B45309]">Bestseller</span>
                                </>
                              )}
                              {item.isJainAvailable && (
                                <>
                                  <span aria-hidden="true" className="text-[#CFC3B5]">
                                    ·
                                  </span>
                                  <span className="font-semibold text-[#15803D]">Jain</span>
                                </>
                              )}
                              {item.isEggless && (
                                <>
                                  <span aria-hidden="true" className="text-[#CFC3B5]">
                                    ·
                                  </span>
                                  <span className="font-semibold text-[#15803D]">Eggless</span>
                                </>
                              )}
                              {hasCustomOptions && (
                                <>
                                  <span aria-hidden="true" className="text-[#CFC3B5]">
                                    ·
                                  </span>
                                  <span className="inline-flex items-center gap-0.5 font-semibold text-[#BE4516]">
                                    <SlidersHorizontal className="h-2.5 w-2.5" />
                                    Custom Sizes/Add-ons
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions Row (Stock toggle + Reorder + Edit + Delete) */}
                        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#EFECE6] pt-3 sm:justify-end sm:border-0 sm:pt-0">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={item.isInStock}
                            onClick={() => toggleItemStock(item.id)}
                            className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                              item.isInStock
                                ? 'border-[#15803D]/25 bg-[#DCFCE7] text-[#15803D]'
                                : 'border-[#DDD4C7] bg-[#F2ECE3] text-[#6B574B]'
                            }`}
                          >
                            <span>{item.isInStock ? 'In Stock' : 'Out of Stock'}</span>
                            <span
                              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                                item.isInStock ? 'bg-[#15803D]' : 'bg-[#9E8E81]'
                              }`}
                            >
                              <span
                                className={`inline-block h-3 w-3 transform rounded-full bg-[#FFFFFF] transition-transform ${
                                  item.isInStock ? 'translate-x-3.5' : 'translate-x-0.5'
                                }`}
                              />
                            </span>
                          </button>

                          <div className="flex items-center gap-1.5">
                            {/* Menu Display Order Controls */}
                            <div className="flex items-center overflow-hidden rounded-xl border border-[#EFECE6] bg-[#FAF7F2]">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveMenuItem(item.id, 'up', visibleIds)}
                                aria-label={`Move ${item.name} up in menu order`}
                                title="Move up"
                                className={`flex h-10 w-9 items-center justify-center transition-colors ${
                                  idx === 0
                                    ? 'cursor-not-allowed text-[#CFC3B5]'
                                    : 'text-[#6B574B] hover:bg-[#F2ECE3] hover:text-[#1E1611] cursor-pointer'
                                }`}
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <span className="h-5 w-px bg-[#EFECE6]" aria-hidden="true" />
                              <button
                                type="button"
                                disabled={idx === filteredMenu.length - 1}
                                onClick={() => moveMenuItem(item.id, 'down', visibleIds)}
                                aria-label={`Move ${item.name} down in menu order`}
                                title="Move down"
                                className={`flex h-10 w-9 items-center justify-center transition-colors ${
                                  idx === filteredMenu.length - 1
                                    ? 'cursor-not-allowed text-[#CFC3B5]'
                                    : 'text-[#6B574B] hover:bg-[#F2ECE3] hover:text-[#1E1611] cursor-pointer'
                                }`}
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingItem(item);
                                setIsDishModalOpen(true);
                              }}
                              aria-label={`Edit ${item.name} and manage photos`}
                              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#EFECE6] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1E1611] transition-colors hover:border-[#D9531E] hover:bg-[#FDF3EF] hover:text-[#BE4516] cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setPendingDeleteItem(item)}
                              aria-label={`Delete ${item.name}`}
                              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EFECE6] bg-[#FAF7F2] text-[#6B574B] transition-colors hover:border-[#B91C1C]/30 hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ================= TAB 3: STORE SETTINGS & TABLE QR ================= */}
          {activeTab === 'settings' && (
            <motion.div
              key="admin-tab-settings"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 space-y-6"
            >
              {/* Store Settings Form */}
              <form
                onSubmit={handleSaveSettings}
                className="space-y-6 rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-5 sm:p-6"
              >
                <div className="border-b border-[#EFECE6] pb-4">
                  <h2 className="font-display text-xl font-bold text-[#1E1611]">
                    Live Storefront Settings
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#6B574B]">
                    Changes sync immediately to the customer menu, delivery fee math, UPI QR, and WhatsApp order slips.
                  </p>
                </div>

                {settingsError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{settingsError}</span>
                  </div>
                )}

                {/* Group 1: Brand & Address */}
                <div className="space-y-3.5">
                  <h3 className="text-xs font-bold tracking-wide text-[#6B574B] uppercase">
                    01. Cafe Identity &amp; Location
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold text-[#1E1611]">
                        Cafe Full Name <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.name}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold text-[#1E1611]">
                        Hero Headline
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.tagline}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({ ...prev, tagline: e.target.value }))
                        }
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0 sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[#1E1611]">
                        Full Cafe Address
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.address}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({ ...prev, address: e.target.value }))
                        }
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Group 2: Contact, UPI & Hours */}
                <div className="space-y-3.5 border-t border-[#EFECE6] pt-5">
                  <h3 className="text-xs font-bold tracking-wide text-[#6B574B] uppercase">
                    02. Phone, WhatsApp &amp; Direct UPI
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold text-[#1E1611]">
                        Call Phone (10 Digits) <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        type="tel"
                        value={settingsDraft.callNumber}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            callNumber: normalizeIndianPhone(e.target.value),
                          }))
                        }
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 font-mono-num text-sm text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold text-[#1E1611]">
                        WhatsApp Number (with 91) <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        type="tel"
                        value={settingsDraft.whatsappNumber}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            whatsappNumber: e.target.value.replace(/\D/g, '').slice(0, 12),
                          }))
                        }
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 font-mono-num text-sm text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold text-[#1E1611]">
                        Cafe UPI ID <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.upiId}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({ ...prev, upiId: e.target.value }))
                        }
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 font-mono-num text-sm text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold text-[#1E1611]">
                        Opening Hours
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.openingHours}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({ ...prev, openingHours: e.target.value }))
                        }
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Group 3: Delivery Pricing & Owner Security */}
                <div className="space-y-3.5 border-t border-[#EFECE6] pt-5">
                  <h3 className="text-xs font-bold tracking-wide text-[#6B574B] uppercase">
                    03. Local Delivery Rules &amp; Owner Security
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold text-[#1E1611]">
                        Local Delivery Fee (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={settingsDraft.deliveryCharge}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            deliveryCharge: Number(e.target.value) || 0,
                          }))
                        }
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 font-mono-num text-sm text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold text-[#1E1611]">
                        Free Delivery Above (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={5000}
                        value={settingsDraft.freeDeliveryThreshold}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            freeDeliveryThreshold: Number(e.target.value) || 0,
                          }))
                        }
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 font-mono-num text-sm text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold text-[#1E1611]">
                        4-Digit Owner Admin PIN <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={settingsDraft.adminPin}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            adminPin: e.target.value.replace(/\D/g, '').slice(0, 4),
                          }))
                        }
                        placeholder="4 digits"
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 font-mono-num text-sm tracking-widest text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-2.5 border-t border-[#EFECE6] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => setIsResetConfirmOpen(true)}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-4 text-xs font-semibold text-[#6B574B] hover:bg-[#F2ECE3] hover:text-[#1E1611] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Demo Defaults
                  </button>

                  <button
                    type="submit"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D9531E] px-6 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#BE4516] active:scale-[0.98] cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                    Save Store Settings
                  </button>
                </div>
              </form>

              {/* TABLE QR CODE STANDEE GENERATOR */}
              <section
                aria-label="Printable Dine-in Table QR Code Generator"
                className="rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-5 sm:p-6"
              >
                <div className="flex items-start gap-3 border-b border-[#EFECE6] pb-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF3EF] text-[#D9531E]">
                    <QrCode className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl font-bold text-[#1E1611]">
                      Dine-In Table QR Standee Generator
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#6B574B]">
                      Print QR cards for every table. Scanning opens the menu with Dine-In mode &amp; Table Number auto-filled.
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
                  {/* Controls */}
                  <div className="min-w-0 space-y-4 md:col-span-7">
                    <div>
                      <label
                        htmlFor="table-qr-input"
                        className="mb-1.5 block text-xs font-semibold text-[#1E1611]"
                      >
                        Select or Enter Table Number
                      </label>
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(
                          (num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setSelectedTableNumber(num)}
                              className={`h-10 rounded-xl border font-mono-num text-xs font-bold transition-colors cursor-pointer ${
                                selectedTableNumber === num
                                  ? 'border-[#D9531E] bg-[#FDF3EF] text-[#BE4516]'
                                  : 'border-[#DDD4C7] bg-[#FAF7F2] text-[#1E1611] hover:border-[#1E1611]/30'
                              }`}
                            >
                              T-{num}
                            </button>
                          )
                        )}
                      </div>

                      <input
                        id="table-qr-input"
                        type="text"
                        maxLength={18}
                        value={selectedTableNumber}
                        onChange={(e) => setSelectedTableNumber(e.target.value)}
                        placeholder="e.g., 4 or Rooftop 2"
                        className="mt-3 h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0 rounded-xl border border-[#EFECE6] bg-[#FAF7F2] p-3.5">
                      <p className="text-[11px] font-semibold text-[#6B574B]">
                        Auto-Fill Table Ordering Link
                      </p>
                      <p className="mt-1 break-all font-mono-num text-xs font-semibold text-[#1E1611]">
                        {tableDeepLink}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap">
                      <button
                        type="button"
                        onClick={() => navigate('/', cleanTableNum)}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D9531E] px-4 text-xs font-semibold text-[#FFFFFF] hover:bg-[#BE4516] cursor-pointer"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Test {tableLabel} Live
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyTableLink}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-4 text-xs font-semibold text-[#1E1611] hover:bg-[#F2ECE3] cursor-pointer"
                      >
                        {copiedTableLink ? (
                          <Check className="h-4 w-4 text-[#15803D]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        {copiedTableLink ? 'Link Copied' : 'Copy Link'}
                      </button>

                      <button
                        type="button"
                        onClick={handlePrintTableTent}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1E1611] px-4 text-xs font-semibold text-[#FAF7F2] hover:bg-[#2C1E16] cursor-pointer"
                      >
                        <Printer className="h-4 w-4" />
                        Print Standee
                      </button>
                    </div>
                  </div>

                  {/* Live Printable Table Tent Card */}
                  <div className="flex justify-center md:col-span-5">
                    <div
                      className={`w-full max-w-[270px] overflow-hidden rounded-3xl border-2 border-[#1E1611] bg-[#FAF7F2] text-center shadow-cafe-card ${
                        printMode === 'table_qr' ? 'print-zone' : ''
                      }`}
                    >
                      <div className="bg-[#1E1611] px-4 py-3.5 text-[#FAF7F2]">
                        <p className="text-[10px] font-bold tracking-[0.2em] text-[#F07447] uppercase">
                          Scan &amp; Order Direct
                        </p>
                        <h3 className="font-display mt-1 text-base font-bold text-[#FFFFFF]">
                          {settings.shortName}
                        </h3>
                      </div>

                      <div className="flex flex-col items-center px-5 py-5">
                        <span className="inline-flex items-center rounded-lg bg-[#FDF3EF] px-3 py-1 font-mono-num text-xs font-bold text-[#BE4516]">
                          {tableLabel.toUpperCase()}
                        </span>

                        <svg
                          viewBox={`0 0 ${tableQrMatrix.length} ${tableQrMatrix.length}`}
                          className="mt-3.5 h-40 w-40 rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] p-2.5"
                          role="img"
                          aria-label={`QR Code for ${tableLabel}`}
                        >
                          {tableQrMatrix.map((row, r) =>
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

                        <p className="mt-3 text-xs font-semibold text-[#1E1611]">
                          Zero Wait · No App Download
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6B574B]">
                          Point phone camera to browse menu &amp; order straight to your table.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </main>
      </div>

      {/* MOBILE STICKY BOTTOM NAVIGATION (One-Hand Thumb-Zone Control + Sliding Active Bar) */}
      <nav
        aria-label="Mobile admin navigation"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[#EFECE6] bg-[#FFFFFF]/96 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-3 px-2">
          {navItems.map(({ id, mobileLabel, Icon, count, highlight }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  active ? 'text-[#D9531E]' : 'text-[#6B574B]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-mobile-tab-bar"
                    transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                    className="absolute inset-x-6 top-0 h-[2.5px] rounded-b-full bg-[#D9531E]"
                  />
                )}
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {highlight && (
                    <span className="absolute -right-2.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D9531E] px-1 font-mono-num text-[9px] font-bold text-[#FFFFFF] tabular-nums">
                      {newOrdersCount}
                    </span>
                  )}
                </span>
                <span>
                  {mobileLabel}
                  {typeof count === 'number' && !highlight ? ` (${count})` : ''}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MULTI-PHOTO ADD / EDIT DISH MODAL */}
      <AdminDishModal
        open={isDishModalOpen}
        editingItem={editingItem}
        existingItems={menuItems}
        categories={categories}
        onCreateCategory={addCategory}
        onClose={() => setIsDishModalOpen(false)}
        onSave={handleSaveDish}
      />

      {/* 2-TAB KITCHEN KOT & DIGITAL CUSTOMER BILL MODAL (PRINT + PNG + WHATSAPP BACKUP) */}
      <AdminReceiptModal
        order={kotOrder}
        settings={settings}
        isPrintZoneActive={printMode === 'kot'}
        onClose={() => setKotOrderId(null)}
        onPrint={handlePrintKot}
        onNotify={pushToast}
      />

      {/* HANDOVER PAYMENT SAFETY GATE (Prevents Accidentally Closing Unpaid/Unverified Orders) */}
      <AnimatePresence>
        {handoverGateOrder && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm payment before delivery handover"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHandoverGateOrder(null)}
              className="fixed inset-0 bg-[#1E1611]/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-sm rounded-3xl border border-[#EFECE6] bg-[#FFFFFF] p-6 shadow-cafe-float"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1E1611]">
                    Confirm Payment First
                  </h3>
                  <p className="font-mono-num text-xs text-[#6B574B] tabular-nums">
                    #ORD-{handoverGateOrder.orderNumber} · {formatINR(handoverGateOrder.totalAmount)}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#6B574B]">
                This order for <strong className="text-[#1E1611]">{handoverGateOrder.customerName}</strong> is currently marked{' '}
                <strong className="text-[#B45309]">
                  {getPaymentStatusLabel(
                    handoverGateOrder.paymentStatus,
                    handoverGateOrder.paymentMethod
                  )}
                </strong>
                . Confirm payment before marking it delivered.
              </p>

              {handoverGateOrder.upiUtr && (
                <p className="mt-2 rounded-xl bg-[#FAF7F2] px-3 py-2 font-mono-num text-xs text-[#1E1611]">
                  Submitted UTR: <strong>{handoverGateOrder.upiUtr}</strong>
                </p>
              )}

              <div className="mt-5 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    updateOrderPayment(handoverGateOrder.id, 'paid');
                    updateOrderStatus(handoverGateOrder.id, 'Delivered');
                    setHandoverGateOrder(null);
                  }}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 text-xs font-semibold text-[#FFFFFF] hover:opacity-92 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Paid ({formatINR(handoverGateOrder.totalAmount)}) &amp; Deliver
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      updateOrderStatus(handoverGateOrder.id, 'Delivered');
                      setHandoverGateOrder(null);
                    }}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1E1611] hover:bg-[#F2ECE3] cursor-pointer"
                  >
                    Deliver (Payment Due)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHandoverGateOrder(null)}
                    className="inline-flex h-10 items-center justify-center rounded-xl px-3 text-xs font-semibold text-[#6B574B] hover:bg-[#FAF7F2] cursor-pointer"
                  >
                    Back
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CANCEL ORDER REASON + AUTO-REFUND TRACKER DIALOG */}
      <AnimatePresence>
        {cancelDialogOrder && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cancel order and record reason"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCancelDialogOrder(null)}
              className="fixed inset-0 bg-[#1E1611]/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-sm rounded-3xl border border-[#EFECE6] bg-[#FFFFFF] p-6 shadow-cafe-float"
            >
              <h3 className="font-display text-lg font-bold text-[#1E1611]">
                Cancel #ORD-{cancelDialogOrder.orderNumber}?
              </h3>
              <p className="mt-1 text-xs text-[#6B574B]">
                Select a reason so your daily ledger and kitchen log stay accurate.
              </p>

              {cancelDialogOrder.paymentStatus === 'paid' && (
                <div className="mt-3 rounded-xl border border-[#B91C1C]/25 bg-[#FEE2E2] px-3 py-2 text-xs font-semibold text-[#B91C1C]">
                  Paid order ({formatINR(cancelDialogOrder.totalAmount)}): Cancelling will automatically mark Refund Pending until returned.
                </div>
              )}

              <div className="mt-4 space-y-1.5">
                {CANCEL_REASONS.map((reason) => {
                  const selected = cancelReason === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setCancelReason(reason)}
                      className={`flex h-10 w-full items-center justify-between rounded-xl border px-3 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#D9531E] bg-[#FDF3EF] text-[#BE4516]'
                          : 'border-[#EFECE6] bg-[#FAF7F2] text-[#1E1611] hover:border-[#DDD4C7]'
                      }`}
                    >
                      <span>{reason}</span>
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancelDialogOrder(null)}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] text-xs font-semibold text-[#1E1611] hover:bg-[#F2ECE3] cursor-pointer"
                >
                  Keep Order
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cancelOrderWithReason(cancelDialogOrder.id, cancelReason);
                    setCancelDialogOrder(null);
                  }}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-[#B91C1C] text-xs font-semibold text-[#FFFFFF] hover:opacity-92 cursor-pointer"
                >
                  Cancel Order
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PAYMENT SCREENSHOT PROOF LIGHTBOX */}
      <AnimatePresence>
        {proofPreviewOrder?.paymentProofUrl && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Payment screenshot for order #ORD-${proofPreviewOrder.orderNumber}`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setProofPreviewOrder(null)}
              className="fixed inset-0 bg-[#1E1611]/75 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#EFECE6] bg-[#FFFFFF] shadow-cafe-sheet"
            >
              <div className="flex items-center justify-between border-b border-[#EFECE6] px-5 py-3.5">
                <div>
                  <h3 className="font-display text-base font-bold text-[#1E1611]">
                    Payment Proof · #ORD-{proofPreviewOrder.orderNumber}
                  </h3>
                  <p className="font-mono-num text-xs text-[#6B574B] tabular-nums">
                    {formatINR(proofPreviewOrder.totalAmount)}
                    {proofPreviewOrder.upiUtr ? ` · UTR: ${proofPreviewOrder.upiUtr}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProofPreviewOrder(null)}
                  aria-label="Close payment proof preview"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2ECE3] text-[#1E1611] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="bg-[#FAF7F2] p-4">
                <img
                  src={proofPreviewOrder.paymentProofUrl}
                  alt={`UPI payment proof uploaded by ${proofPreviewOrder.customerName}`}
                  referrerPolicy="no-referrer"
                  className="mx-auto max-h-[60dvh] w-auto rounded-xl border border-[#DDD4C7] object-contain"
                />
              </div>
              <div className="flex items-center gap-2 border-t border-[#EFECE6] p-4">
                {proofPreviewOrder.paymentStatus !== 'paid' && (
                  <button
                    type="button"
                    onClick={() => {
                      updateOrderPayment(proofPreviewOrder.id, 'paid');
                      setProofPreviewOrder(null);
                    }}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#15803D] px-4 text-xs font-semibold text-[#FFFFFF] hover:opacity-92 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Verify Paid ({formatINR(proofPreviewOrder.totalAmount)})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setProofPreviewOrder(null)}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-4 text-xs font-semibold text-[#1E1611] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Safe Delete Dish Confirmation Dialog */}
      <AnimatePresence>
        {pendingDeleteItem && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm delete menu item"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPendingDeleteItem(null)}
              className="fixed inset-0 bg-[#1E1611]/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-sm rounded-3xl border border-[#EFECE6] bg-[#FFFFFF] p-6 shadow-cafe-float"
            >
              <h3 className="font-display text-lg font-bold text-[#1E1611]">
                Delete “{pendingDeleteItem.name}”?
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6B574B]">
                This dish and its photos will be removed from the live storefront and any active customer carts immediately.
              </p>
              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingDeleteItem(null)}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] text-xs font-semibold text-[#1E1611] hover:bg-[#F2ECE3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteMenuItem(pendingDeleteItem.id);
                    setPendingDeleteItem(null);
                  }}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-[#B91C1C] text-xs font-semibold text-[#FFFFFF] hover:opacity-92 cursor-pointer"
                >
                  Delete Dish
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Safe Reset Demo Confirmation Dialog */}
      <AnimatePresence>
        {isResetConfirmOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm reset demo data"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsResetConfirmOpen(false)}
              className="fixed inset-0 bg-[#1E1611]/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-sm rounded-3xl border border-[#EFECE6] bg-[#FFFFFF] p-6 shadow-cafe-float"
            >
              <h3 className="font-display text-lg font-bold text-[#1E1611]">
                Reset All Demo Data?
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6B574B]">
                This restores the original 14 Jhunjhunu menu items, 3 sample orders, and default cafe settings.
              </p>
              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] text-xs font-semibold text-[#1E1611] hover:bg-[#F2ECE3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setIsResetConfirmOpen(false);
                  }}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-[#1E1611] text-xs font-semibold text-[#FAF7F2] hover:bg-[#2C1E16] cursor-pointer"
                >
                  Reset Defaults
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
