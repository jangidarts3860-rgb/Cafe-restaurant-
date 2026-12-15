import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bike,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  ExternalLink,
  Flame,
  Plus,
  ReceiptText,
  RotateCcw,
  Star,
  Store,
  Utensils,
  UtensilsCrossed,
  X,
  XCircle,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext';
import { HOUSE_PAIRINGS } from '../data/seedData';
import { MenuCategory, Order } from '../types/cafe';
import { UI_COPY, useBodyScrollLock, useEscapeKey } from '../utils/edgeGuards';
import { buildWhatsAppOrderUrl, formatINR, formatRelativeTime } from '../utils/whatsapp';
import { CafeImage } from './CafeImage';

export function HousePairingsRail() {
  const { menuItems, addComboToCart, locale, shopOpen } = useCafe();
  const copy = UI_COPY[locale];

  return (
    <div aria-label="Curated house pairings" className="mt-7">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-[#1E1611] sm:text-2xl">
            {copy.housePairingsTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[#6B574B]">
            Popular pairings added in one tap
          </p>
        </div>
        <span className="hidden font-mono-num text-xs text-[#6B574B] tabular-nums sm:inline">
          {HOUSE_PAIRINGS.length} pairings
        </span>
      </div>

      <div className="scrollbar-none -mx-4 flex gap-3.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {HOUSE_PAIRINGS.map((pairing, idx) => {
          const dishA = menuItems.find((m) => m.id === pairing.itemIds[0]);
          const dishB = menuItems.find((m) => m.id === pairing.itemIds[1]);
          if (!dishA || !dishB) return null;

          const soldOutDish = !dishA.isInStock ? dishA : !dishB.isInStock ? dishB : null;
          const isAvailable = !soldOutDish;
          const pairPrice = dishA.price + dishB.price;
          const photoA = dishA.images?.[0] || dishA.imageUrl;
          const photoB = dishB.images?.[0] || dishB.imageUrl;

          return (
            <motion.article
              key={pairing.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className={`group flex w-[280px] shrink-0 flex-col justify-between overflow-hidden rounded-[20px] border border-[#EFECE6] bg-[#FFFFFF] p-3.5 shadow-cafe-card transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-[#DDD4C7] sm:w-auto ${
                !isAvailable ? 'opacity-70' : ''
              }`}
            >
              <div>
                {/* Real Dual-Dish Editorial Photo Frame */}
                <div className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-2xl bg-[#F2ECE3]">
                  <div className="aspect-[4/3] overflow-hidden bg-[#F2ECE3]">
                    {photoA ? (
                      <CafeImage
                        src={photoA}
                        alt={dishA.name}
                        className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${!dishA.isInStock ? 'grayscale' : ''}`}
                      />
                    ) : null}
                  </div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#F2ECE3]">
                    {photoB ? (
                      <CafeImage
                        src={photoB}
                        alt={dishB.name}
                        className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${!dishB.isInStock ? 'grayscale' : ''}`}
                      />
                    ) : null}
                  </div>
                </div>

                <p className="mt-3 text-[11px] font-semibold text-[#6B574B]">{pairing.note}</p>
                <h3 className="mt-0.5 text-sm font-bold leading-snug text-[#1E1611]">
                  {pairing.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6B574B]">
                  {pairing.subtitle}
                </p>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#EFECE6] pt-3">
                <span className="font-mono-num text-sm font-bold text-[#1E1611] tabular-nums">
                  {formatINR(pairPrice)}
                </span>

                {isAvailable ? (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => addComboToCart(pairing.itemIds, pairing.title)}
                    className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-[#D9531E] bg-[#FDF3EF] px-3.5 text-xs font-bold text-[#BE4516] transition-colors hover:bg-[#D9531E] hover:text-[#FFFFFF] whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    <span>{shopOpen ? 'Add Pair' : 'Pre-Order Pair'}</span>
                  </motion.button>
                ) : (
                  <span className="text-[11px] font-semibold text-[#B91C1C]">
                    Sold Out · {soldOutDish?.name.split(' ')[0]}
                  </span>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}

export interface MenuIndexEntry {
  category: MenuCategory;
  count: number;
  inStockCount: number;
  minPrice: number;
  thumbUrl?: string;
}

export function MenuQuickJumpFab({
  categories,
  bestsellersCount = 0,
  activeCategory,
  hasActiveFilters = false,
  onSelectCategory,
  onSelectBestsellers,
}: {
  categories: MenuIndexEntry[];
  bestsellersCount?: number;
  activeCategory?: string;
  hasActiveFilters?: boolean;
  onSelectCategory: (cat: MenuCategory) => void;
  onSelectBestsellers?: () => void;
}) {
  const { cartCount, locale, shopOpen } = useCafe();
  const copy = UI_COPY[locale];
  const [open, setOpen] = useState(false);
  const [showFab, setShowFab] = useState(false);

  useBodyScrollLock(open);
  useEscapeKey(open, () => setOpen(false));

  // Keep Hero completely unobstructed — reveal Quick-Jump Menu FAB only once user scrolls into Menu
  useEffect(() => {
    const updateVisibility = () => {
      const menuEl = document.getElementById('menu-section');
      if (menuEl) {
        const rect = menuEl.getBoundingClientRect();
        setShowFab(rect.top < window.innerHeight * 0.55);
      } else {
        setShowFab(window.scrollY > 380);
      }
    };
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  if (categories.length === 0) return null;

  const totalDishes = categories.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <>
      {/* Scroll-Aware Floating Quick-Jump Menu Button positioned cleanly above mobile cart bar */}
      <AnimatePresence>
        {showFab && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className={`fixed right-4 z-30 transition-[bottom] duration-200 lg:bottom-6 lg:left-6 lg:right-auto ${
              cartCount > 0 ? 'bottom-20' : 'bottom-5'
            }`}
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setOpen(true)}
              aria-label="Open menu sections index"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-[#FFFFFF]/15 bg-[#1E1611] px-4 text-xs font-bold tracking-wide text-[#FAF7F2] shadow-cafe-float cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-[#F07447]" />
              <span>{copy.menuJump}</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Artisanal Cafe Menu Index Bottom Sheet */}
      <AnimatePresence>
        {open && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Explore menu sections"
            className="fixed inset-0 z-40 flex items-end justify-center p-0 sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-[#1E1611]/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 32, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className="relative z-10 flex w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border border-[#EFECE6]/20 bg-[#FAF7F2] shadow-cafe-sheet sm:rounded-[26px]"
            >
              {/* Dark Espresso Editorial Header */}
              <div className="bg-[#1E1611] px-5 pb-4 pt-3 text-[#FAF7F2]">
                <div
                  aria-hidden="true"
                  className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#FAF7F2]/25 sm:hidden"
                />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono-num text-[10px] font-bold tracking-[0.16em] text-[#F07447] uppercase">
                      Cafe Menu Index
                    </p>
                    <h3 className="mt-0.5 font-display text-xl font-bold tracking-tight text-[#FAF7F2]">
                      Explore Our Kitchen
                    </h3>
                    <p className="mt-0.5 text-xs text-[#DDD4C7]">
                      {totalDishes} {totalDishes === 1 ? 'dish' : 'dishes'} across{' '}
                      {categories.length} {categories.length === 1 ? 'section' : 'sections'}
                      {hasActiveFilters ? ' · Filtered view' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close menu index"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF]/10 text-[#FAF7F2] transition-colors hover:bg-[#FFFFFF]/20 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Category Cards */}
              <div className="max-h-[60dvh] space-y-2 overflow-y-auto px-4 py-3.5">
                {/* Featured Bestsellers Shortcut */}
                {bestsellersCount > 0 && onSelectBestsellers && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      setOpen(false);
                      onSelectBestsellers();
                    }}
                    className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-colors cursor-pointer ${
                      activeCategory === 'Bestsellers'
                        ? 'border-[#D9531E] bg-[#FDF3EF]'
                        : 'border-[#F4C1AE]/80 bg-[#FDF3EF]/75 hover:border-[#D9531E] hover:bg-[#FDF3EF]'
                    }`}
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D9531E] text-[#FFFFFF]">
                      <Star className="h-5 w-5 fill-[#FFFFFF]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-bold text-[#1E1611]">Jhunjhunu Bestsellers</p>
                      <p className="mt-0.5 text-xs text-[#BE4516]">
                        Most reordered customer favourites
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 pr-1">
                      <span className="font-mono-num text-xs font-bold text-[#BE4516] tabular-nums">
                        {bestsellersCount}
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#BE4516]" />
                    </div>
                  </motion.button>
                )}

                {/* Visual Category Rows */}
                <ul className="space-y-2">
                  {categories.map(({ category, count, inStockCount, minPrice, thumbUrl }) => {
                    const isCurrent = activeCategory === category;
                    const allSoldOut = inStockCount === 0;
                    const stockNote = allSoldOut
                      ? 'Temporarily sold out'
                      : inStockCount < count
                        ? `${inStockCount} of ${count} available`
                        : `${count} ${count === 1 ? 'dish' : 'dishes'}`;

                    return (
                      <li key={category}>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.985 }}
                          onClick={() => {
                            setOpen(false);
                            onSelectCategory(category);
                          }}
                          className={`group flex min-h-[64px] w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-colors cursor-pointer ${
                            isCurrent
                              ? 'border-[#1E1611] bg-[#FFFFFF] shadow-xs'
                              : 'border-[#EFECE6] bg-[#FFFFFF] hover:border-[#DDD4C7] hover:bg-[#FFFFFF]'
                          }`}
                        >
                          {/* Category Real Dish Thumbnail */}
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F2ECE3]">
                            {thumbUrl ? (
                              <CafeImage
                                src={thumbUrl}
                                alt={category}
                                className={`h-full w-full object-cover transition-transform duration-200 group-hover:scale-105 ${
                                  allSoldOut ? 'grayscale opacity-70' : ''
                                }`}
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[#6B574B]">
                                <UtensilsCrossed className="h-5 w-5" />
                              </div>
                            )}
                          </div>

                          {/* Category Name + Starting Price & Availability */}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-bold text-[#1E1611] group-hover:text-[#BE4516]">
                              {category}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6B574B]">
                              <span className="font-mono-num font-semibold text-[#1E1611] tabular-nums">
                                From {formatINR(minPrice)}
                              </span>
                              <span aria-hidden="true" className="text-[#CFC3B5]">
                                ·
                              </span>
                              <span className={allSoldOut ? 'font-semibold text-[#B91C1C]' : ''}>
                                {stockNote}
                              </span>
                            </p>
                          </div>

                          {/* Right Count + Arrow */}
                          <div className="flex shrink-0 items-center gap-1.5 pr-1">
                            <span className="font-mono-num text-xs font-bold text-[#6B574B] tabular-nums">
                              {count}
                            </span>
                            <ChevronRight className="h-4 w-4 text-[#6B574B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#BE4516]" />
                          </div>
                        </motion.button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Clean Footer Context Line */}
              <div className="flex items-center justify-between border-t border-[#EFECE6] bg-[#FFFFFF] px-5 py-3 text-[11px] font-medium text-[#6B574B]">
                <span>{shopOpen ? 'Kitchen open · Made fresh to order' : 'Kitchen closed · Pre-orders open'}</span>
                <span className="font-mono-num text-[#6B574B]">Tap to jump</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function LiveOrderTracker({ order }: { order: Order }) {
  if (order.status === 'Cancelled') {
    return (
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]">
        <XCircle className="h-4 w-4 shrink-0" />
        <span>Order cancelled by cafe. Call us if you need help.</span>
      </div>
    );
  }

  const stageIndex =
    order.status === 'New'
      ? 0
      : order.status === 'Preparing'
        ? 1
        : order.status === 'Out for Delivery'
          ? 2
          : 3;

  const thirdLabel =
    order.orderType === 'delivery'
      ? 'On the Way'
      : order.orderType === 'pickup'
        ? 'Ready'
        : 'Serving';

  const ThirdIcon =
    order.orderType === 'delivery'
      ? Bike
      : order.orderType === 'pickup'
        ? Store
        : Utensils;

  const steps = [
    { label: 'Placed', Icon: ReceiptText },
    { label: 'Preparing', Icon: Flame },
    { label: thirdLabel, Icon: ThirdIcon },
    { label: 'Delivered', Icon: CheckCircle2 },
  ];

  const progressPercent = (stageIndex / (steps.length - 1)) * 100;

  const statusCaption =
    stageIndex === 0
      ? 'Order received — waiting for kitchen confirmation.'
      : stageIndex === 1
        ? 'Chef is preparing your order fresh right now.'
        : stageIndex === 2
          ? order.orderType === 'delivery'
            ? 'Rider left our cafe — arriving soon.'
            : order.orderType === 'pickup'
              ? 'Packed & hot at the counter — ready for pickup.'
              : `Serving hot to ${order.tableNumber || 'your table'}.`
          : 'Delivered — hope you enjoyed your order!';

  return (
    <div className="mt-4 rounded-2xl bg-[#FAF7F2] px-3.5 py-4">
      <div className="relative flex items-center justify-between">
        {/* Track Background */}
        <div
          aria-hidden="true"
          className="absolute left-5 right-5 top-4 h-1 rounded-full bg-[#EFECE6]"
        />
        {/* Animated GPU Compositor Fill Bar */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ scaleX: progressPercent / 100 }}
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          className={`absolute left-5 right-5 top-4 h-1 origin-left rounded-full will-change-transform ${
            stageIndex === 3 ? 'bg-[#15803D]' : 'bg-[#D9531E]'
          }`}
        />

        {steps.map(({ label, Icon }, idx) => {
          const done = idx < stageIndex;
          const active = idx === stageIndex;
          return (
            <div key={label} className="relative z-10 flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors ${
                  done || (active && stageIndex === 3)
                    ? 'border-[#15803D] bg-[#15803D] text-[#FFFFFF]'
                    : active
                      ? 'border-[#D9531E] bg-[#D9531E] text-[#FFFFFF] shadow-xs'
                      : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#6B574B]'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
              </div>
              <span
                className={`mt-1.5 text-[11px] font-semibold ${
                  active || done ? 'text-[#1E1611]' : 'text-[#6B574B]'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-3 border-t border-[#EFECE6] pt-2.5 text-xs font-medium text-[#6B574B]">
        {statusCaption}
      </p>
    </div>
  );
}

export function MyOrdersDrawer() {
  const {
    isMyOrdersOpen,
    setIsMyOrdersOpen,
    customerOrders,
    setLatestConfirmedOrder,
    reorderPastOrder,
    setIsMobileCartOpen,
    settings,
  } = useCafe();

  useBodyScrollLock(isMyOrdersOpen);
  useEscapeKey(isMyOrdersOpen, () => setIsMyOrdersOpen(false));

  return (
    <AnimatePresence>
      {isMyOrdersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Your Recent Orders and Live Tracker"
          className="fixed inset-0 z-40 flex items-end justify-end sm:items-stretch"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsMyOrdersOpen(false)}
            className="fixed inset-0 bg-[#1E1611]/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative z-10 flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-[#FAF7F2] shadow-cafe-sheet sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-[28px]"
          >
            {/* Dark Espresso Header (Consistent with Menu Index & Receipt Sheets) */}
            <div className="shrink-0 bg-[#1E1611] px-5 pb-4 pt-3 text-[#FAF7F2]">
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#FAF7F2]/25 sm:hidden"
              />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono-num text-[10px] font-bold tracking-[0.16em] text-[#F07447] uppercase">
                    Live Status
                  </p>
                  <h2 className="mt-0.5 font-display text-xl font-bold text-[#FFFFFF]">
                    Your Orders
                  </h2>
                  <p className="mt-0.5 text-xs text-[#CFC3B5]">
                    {customerOrders.length === 0
                      ? 'Saved orders on this device'
                      : `${customerOrders.length} ${customerOrders.length === 1 ? 'order' : 'orders'} · Real-time kitchen updates`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMyOrdersOpen(false)}
                  aria-label="Close your orders"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF]/10 text-[#FAF7F2] transition-colors hover:bg-[#FFFFFF]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07447] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:p-5">
              {customerOrders.length === 0 ? (
                <div className="rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-6 text-center">
                  <p className="font-display text-base font-bold text-[#1E1611]">
                    No recent orders yet
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6B574B]">
                    Orders you place on this device appear here with live kitchen progress and saved digital receipts.
                  </p>
                </div>
              ) : (
                customerOrders.map((order) => {
                  const statusTone =
                    order.status === 'Delivered'
                      ? 'text-[#15803D]'
                      : order.status === 'Cancelled'
                        ? 'text-[#B91C1C]'
                        : order.status === 'Out for Delivery'
                          ? 'text-[#1D4ED8]'
                          : 'text-[#B45309]';

                  const orderModeLabel =
                    order.orderType === 'delivery'
                      ? order.deliveryArea
                        ? `Delivery · ${order.deliveryArea}`
                        : 'Home Delivery'
                      : order.orderType === 'pickup'
                        ? 'Self-Pickup'
                        : `Dine-in · ${order.tableNumber || 'Table'}`;

                  return (
                    <article
                      key={order.id}
                      className="rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-4 shadow-cafe-card"
                    >
                      {/* Header Row */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-num text-sm font-bold text-[#1E1611] tabular-nums">
                              #ORD-{order.orderNumber}
                            </span>
                            <span aria-hidden="true" className="text-[#CFC3B5]">
                              ·
                            </span>
                            <span className={`text-xs font-bold ${statusTone}`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#6B574B]">
                            {formatRelativeTime(order.createdAt)} · {orderModeLabel}
                          </p>
                        </div>

                        <span className="shrink-0 font-mono-num text-sm font-bold text-[#1E1611] tabular-nums">
                          {formatINR(order.totalAmount)}
                        </span>
                      </div>

                      {order.scheduledSlot && (
                        <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#B45309]">
                          <Clock3 className="h-3.5 w-3.5 shrink-0" />
                          Pre-Order · {order.scheduledSlot}
                        </p>
                      )}

                      {/* 4-Step Live Visual Order Progress */}
                      <LiveOrderTracker order={order} />

                      {/* Clean Itemized List */}
                      <ul className="mt-3.5 space-y-1.5 border-t border-[#EFECE6] pt-3 text-xs text-[#6B574B]">
                        {order.items.map((item, idx) => (
                          <li key={`${order.id}-${idx}`} className="flex items-start justify-between gap-2 leading-snug">
                            <span className="min-w-0">
                              <strong className="font-semibold text-[#1E1611]">
                                {item.qty}× {item.name}
                              </strong>
                              {item.customizationSummary && (
                                <span className="mt-0.5 block pl-4 text-[11px] text-[#6B574B]">
                                  {item.customizationSummary}
                                </span>
                              )}
                            </span>
                            <span className="shrink-0 font-mono-num font-semibold text-[#1E1611] tabular-nums">
                              {formatINR(item.price * item.qty)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {/* Balanced, Non-Cramped Action Buttons */}
                      <div className="mt-4 space-y-2 border-t border-[#EFECE6] pt-3.5">
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setIsMyOrdersOpen(false);
                              setLatestConfirmedOrder(order);
                            }}
                            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1E1611] transition-colors hover:bg-[#F2ECE3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] cursor-pointer"
                          >
                            <ReceiptText className="h-3.5 w-3.5" />
                            View Receipt
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              reorderPastOrder(order);
                              setIsMyOrdersOpen(false);
                              if (window.innerWidth < 1024) {
                                setIsMobileCartOpen(true);
                              }
                            }}
                            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#F4C1AE] bg-[#FDF3EF] px-3 text-xs font-semibold text-[#BE4516] transition-colors hover:bg-[#FAE2D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reorder
                          </button>
                        </div>

                        <a
                          href={buildWhatsAppOrderUrl(order, settings)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#15803D] px-4 text-xs font-semibold text-[#FFFFFF] transition-opacity hover:opacity-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
                        >
                          <span>Share Order on WhatsApp</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
