import { useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  Check,
  ChevronDown,
  Clock3,
  Flame,
  MapPin,
  Phone,
  QrCode,
  ReceiptText,
  Share2,
  ShoppingBag,
  Store,
  WifiOff,
  X,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext';
import { JHUNJHUNU_DELIVERY_ZONES } from '../data/seedData';
import {
  copyTextSafely,
  UI_COPY,
  useBodyScrollLock,
  useEscapeKey,
  useOnlineStatus,
} from '../utils/edgeGuards';
import { CafeLogo } from './CafeLogo';

export function StorefrontHeader() {
  const {
    shopOpen,
    kitchenLoad,
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    liveEtaLabel,
    setOrderType,
    settings,
    locale,
    activeTableTag,
    clearActiveTableTag,
    cartCount,
    customerOrders,
    setIsMobileCartOpen,
    setIsMyOrdersOpen,
    pushToast,
  } = useCafe();

  const copy = UI_COPY[locale];
  const isOnline = useOnlineStatus();
  const [isZoneSheetOpen, setIsZoneSheetOpen] = useState(false);

  useBodyScrollLock(isZoneSheetOpen);
  useEscapeKey(isZoneSheetOpen, () => setIsZoneSheetOpen(false));

  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const handleCartClick = () => {
    if (window.innerWidth >= 1024) {
      const cartEl = document.getElementById('desktop-cart-sidebar');
      if (cartEl) {
        cartEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    setIsMobileCartOpen(true);
  };

  const handleSelectZone = (zoneId: string) => {
    setSelectedZoneId(zoneId);
    const zone = JHUNJHUNU_DELIVERY_ZONES.find((z) => z.id === zoneId);
    if (zone && !zone.inRange) {
      pushToast(
        `${zone.label} is outside our 4 km rider zone — switch to Self-Pickup in 1 tap.`,
        'warning'
      );
    } else if (zone) {
      pushToast(`Delivery area set to ${zone.label} (${zone.distanceKm}).`, 'success');
    }
    setIsZoneSheetOpen(false);
  };

  const handleSwitchToPickup = () => {
    setOrderType('pickup');
    setIsZoneSheetOpen(false);
    pushToast('Switched to Self-Pickup — collect hot & fresh at Mandawa Mod counter!', 'success');
  };

  const handleShareCafe = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: settings.name,
      text: `Order fresh direct from ${settings.name}!`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch {
      // Fallback to copy
    }

    const copied = await copyTextSafely(shareUrl);
    if (copied) {
      pushToast('Cafe ordering link copied — share it on WhatsApp!', 'success');
    } else {
      pushToast('Copy the URL from your browser address bar to share.', 'info');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#EFECE6] bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2.5 px-4 sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <a
              href="#top"
              aria-label={`${settings.name} — Back to top`}
              className="group flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] focus-visible:ring-offset-2 sm:gap-3"
            >
              <CafeLogo variant="light" className="h-9 w-9 group-hover:scale-[1.03] sm:h-10 sm:w-10" />
              <div className="flex min-w-0 flex-col justify-center">
                <span className="font-display truncate text-[15px] font-bold leading-tight tracking-tight text-[#1E1611] sm:text-lg whitespace-nowrap">
                  <span className="sm:hidden">{settings.shortName}</span>
                  <span className="hidden sm:inline">{settings.name}</span>
                </span>

                {/* Quiet Typographic Live Kitchen Status */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${shopOpen ? 'open' : 'closed'}-${kitchenLoad}`}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className={`mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold leading-none whitespace-nowrap sm:text-xs ${
                      !shopOpen
                        ? 'text-[#B91C1C]'
                        : kitchenLoad === 'rush'
                          ? 'text-[#B45309]'
                          : 'text-[#15803D]'
                    }`}
                  >
                    {kitchenLoad === 'rush' && shopOpen ? (
                      <Flame className="h-3 w-3 shrink-0" />
                    ) : (
                      <Clock3 className="h-3 w-3 shrink-0" />
                    )}
                    <span>
                      {!shopOpen
                        ? copy.closed
                        : kitchenLoad === 'rush'
                          ? 'Busy Kitchen · +10 mins'
                          : 'Open · 10 AM – 11 PM'}
                    </span>
                  </motion.span>
                </AnimatePresence>
              </div>
            </a>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

            {/* Recent Orders & Live Tracker Button */}
            {customerOrders.length > 0 && (
              <button
                type="button"
                onClick={() => setIsMyOrdersOpen(true)}
                aria-label={`View your recent orders (${customerOrders.length})`}
                className="relative inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#EFECE6] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1E1611] transition-colors hover:bg-[#F2ECE3] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] cursor-pointer"
              >
                <ReceiptText className="h-4 w-4 text-[#D9531E]" />
                <span className="hidden sm:inline whitespace-nowrap">{copy.myOrders}</span>
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FDF3EF] px-1 text-[10px] font-bold text-[#BE4516] tabular-nums">
                  {customerOrders.length}
                </span>
              </button>
            )}

            {/* Share Cafe Action */}
            <button
              type="button"
              onClick={handleShareCafe}
              aria-label={copy.shareCafe}
              title={copy.shareCafe}
              className="hidden h-11 w-11 items-center justify-center rounded-full bg-[#F2ECE3] text-[#1E1611] transition-colors hover:bg-[#ECE4D9] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] cursor-pointer sm:inline-flex"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <a
              href={`tel:+91${settings.callNumber}`}
              aria-label={`Call ${settings.shortName}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F2ECE3] text-[#1E1611] transition-colors hover:bg-[#ECE4D9] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] sm:w-auto sm:gap-1.5 sm:px-3.5"
            >
              <Phone className="h-4 w-4" />
              <span className="hidden text-xs font-semibold lg:inline whitespace-nowrap">
                {copy.call}
              </span>
            </a>

            <button
              type="button"
              onClick={handleCartClick}
              aria-label={`View Cart (${cartCount} items)`}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1E1611] text-[#FAF7F2] transition-[background-color,transform] duration-150 hover:bg-[#2C1E16] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                    className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D9531E] px-1 text-[11px] font-bold text-[#FFFFFF] tabular-nums"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
        {/* Subtle 2px GPU Scroll Reading Hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothScrollProgress }}
          className="h-[2px] origin-left bg-[#D9531E]/85 will-change-transform"
        />
      </header>

      {/* Slim 1-Line Delivery Area & Service Strip (Replaces bulky Hero form box) */}
      <div className="border-b border-[#EFECE6] bg-[#F4EFE7]">
        <div className="mx-auto flex min-h-[40px] max-w-7xl items-center justify-between gap-2 px-4 py-1 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setIsZoneSheetOpen(true)}
            aria-label="Change Jhunjhunu delivery area"
            className="inline-flex min-h-[36px] min-w-0 items-center gap-1.5 rounded-lg text-left text-xs font-medium text-[#6B574B] transition-colors hover:text-[#1E1611] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D9531E]" />
            <span className="truncate">
              <span className="hidden sm:inline">Delivering to </span>
              <strong className="font-semibold text-[#1E1611]">{selectedZone.label}</strong>
              <span className="text-[#6B574B]"> · {selectedZone.distanceKm}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#6B574B]" />
          </button>

          <div className="flex shrink-0 items-center gap-3 text-[11px] font-semibold">
            {!selectedZone.inRange ? (
              <button
                type="button"
                onClick={handleSwitchToPickup}
                className="inline-flex items-center gap-1 text-[#BE4516] hover:underline cursor-pointer"
              >
                <Store className="h-3 w-3 shrink-0" />
                <span>Self-Pickup Only</span>
              </button>
            ) : (
              <span className="font-mono-num text-[#6B574B] tabular-nums">
                <span className="hidden sm:inline">Dine-in · Pickup · </span>
                <span className={kitchenLoad === 'rush' ? 'text-[#B45309]' : 'text-[#15803D]'}>
                  {liveEtaLabel}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Contextual Table QR Banner (?table=4 auto-fill) */}
      <AnimatePresence>
        {activeTableTag && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-[#D9531E]/20 bg-[#1E1611] text-[#FAF7F2]"
          >
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
              <span className="inline-flex items-center gap-2 font-medium">
                <QrCode className="h-4 w-4 shrink-0 text-[#F07447]" />
                <span>
                  Table QR Connected: Ordering for{' '}
                  <strong className="font-bold text-[#FFFFFF]">{activeTableTag}</strong> (Dine-in pre-selected)
                </span>
              </span>
              <button
                type="button"
                onClick={clearActiveTableTag}
                aria-label="Clear table mode"
                className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#FFFFFF]/12 px-2.5 text-[11px] font-semibold text-[#FAF7F2] hover:bg-[#FFFFFF]/22 cursor-pointer"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline 4G Network Guard Banner */}
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            role="status"
            className="overflow-hidden border-b border-[#B45309]/20 bg-[#FEF3C7]"
          >
            <div className="px-4 py-2 text-center text-xs font-semibold text-[#B45309]">
              <span className="inline-flex items-center justify-center gap-2">
                <WifiOff className="h-4 w-4 shrink-0" />
                {copy.offlineNotice}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Closed-Hours Graceful Pre-Order Banner (Zero Dead-End) */}
      <AnimatePresence>
        {!shopOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="status"
            className="overflow-hidden border-b border-[#B45309]/20 bg-[#FEF3C7]"
          >
            <div className="px-4 py-2.5 text-center text-xs font-semibold text-[#B45309] sm:text-sm">
              <span className="inline-flex items-center justify-center gap-2">
                <Clock3 className="h-4 w-4 shrink-0" />
                Kitchen is currently closed — Pre-Orders are open! Add dishes now &amp; pick an opening slot in Cart.
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightweight Delivery Area Picker Sheet */}
      <AnimatePresence>
        {isZoneSheetOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose Jhunjhunu delivery area"
            className="fixed inset-0 z-40 flex items-end justify-center p-0 sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsZoneSheetOpen(false)}
              className="fixed inset-0 bg-[#1E1611]/55 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-t-[24px] border border-[#EFECE6] bg-[#FFFFFF] shadow-cafe-float sm:rounded-[24px]"
            >
              <div className="flex items-center justify-between border-b border-[#EFECE6] px-5 py-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1E1611]">
                    Select Delivery Area
                  </h2>
                  <p className="text-xs text-[#6B574B]">
                    Direct rider delivery within 4 km of Mandawa Mod, {settings.city}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsZoneSheetOpen(false)}
                  aria-label="Close delivery area picker"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2ECE3] text-[#1E1611] hover:bg-[#ECE4D9] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ul className="max-h-[60dvh] divide-y divide-[#EFECE6] overflow-y-auto p-2.5">
                {JHUNJHUNU_DELIVERY_ZONES.map((zone) => {
                  const isSelected = zone.id === selectedZoneId;
                  const eta = zone.inRange
                    ? kitchenLoad === 'rush'
                      ? zone.etaRush
                      : zone.etaNormal
                    : 'Self-Pickup Only';
                  return (
                    <li key={zone.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectZone(zone.id)}
                        className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#FDF3EF]' : 'hover:bg-[#FAF7F2]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1E1611]">{zone.label}</p>
                          <p className="text-xs text-[#6B574B] tabular-nums">
                            {zone.distanceKm} ·{' '}
                            <span className={zone.inRange ? 'text-[#15803D]' : 'text-[#B91C1C]'}>
                              {eta}
                            </span>
                          </p>
                        </div>
                        {isSelected && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D9531E] text-[#FFFFFF]">
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="border-t border-[#EFECE6] bg-[#FAF7F2] px-5 py-3.5">
                <button
                  type="button"
                  onClick={handleSwitchToPickup}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#1E1611] transition-colors hover:bg-[#F2ECE3] cursor-pointer"
                >
                  <Store className="h-4 w-4 text-[#D9531E]" />
                  Coming to the cafe? Switch to Self-Pickup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
