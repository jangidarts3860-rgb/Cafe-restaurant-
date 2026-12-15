import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'motion/react';
import {
  Cake,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  Flame,
  MessageSquareText,
  Minus,
  Plus,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext';
import { getCategoryCustomization } from '../data/seedData';
import { MAX_ITEM_QTY, useBodyScrollLock, useEscapeKey } from '../utils/edgeGuards';
import { formatINR } from '../utils/whatsapp';
import { DishVisual, FssaiMark } from './DishVisual';

export function DishPreviewModal() {
  const {
    previewItem,
    setPreviewItem,
    addCustomizedToCart,
    shopOpen,
    pushToast,
  } = useCafe();

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [dishNote, setDishNote] = useState('');
  const [qty, setQty] = useState(1);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  const isOpen = Boolean(previewItem);
  useBodyScrollLock(isOpen);
  useEscapeKey(isOpen, () => setPreviewItem(null));

  const baseConfig = previewItem ? getCategoryCustomization(previewItem.category) : null;
  const effectiveVariants = previewItem?.customVariants ?? baseConfig?.variants;
  const effectiveVariantTitle =
    previewItem?.customVariantTitle?.trim() || baseConfig?.variantTitle || 'Choose Size';
  const effectiveAddons = previewItem?.customAddons ?? baseConfig?.addons ?? [];
  const config = baseConfig;

  const galleryPhotos = previewItem
    ? previewItem.images && previewItem.images.length > 0
      ? previewItem.images
      : previewItem.imageUrl
        ? [previewItem.imageUrl]
        : []
    : [];

  // Reset selections & scroll position when switching dishes
  useEffect(() => {
    if (!previewItem) return;
    const cfg = getCategoryCustomization(previewItem.category);
    const variants = previewItem.customVariants ?? cfg.variants;
    setSelectedVariantId(variants?.[0]?.id || '');
    setSelectedAddonIds([]);
    setDishNote('');
    setQty(1);
    setActivePhotoIdx(0);
    setShowStickyBar(false);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [previewItem]);

  // Gently preload remaining angles when modal opens so swipes never stall
  useEffect(() => {
    if (!previewItem || galleryPhotos.length <= 1) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;
    galleryPhotos.slice(1).forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, [previewItem, galleryPhotos]);

  // Arrow navigation for multi-photo dish gallery
  useEffect(() => {
    if (!previewItem || galleryPhotos.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActivePhotoIdx((prev) => (prev + 1) % galleryPhotos.length);
      } else if (e.key === 'ArrowLeft') {
        setActivePhotoIdx((prev) => (prev - 1 + galleryPhotos.length) % galleryPhotos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewItem, galleryPhotos.length]);

  const activeVariant = effectiveVariants?.find((v) => v.id === selectedVariantId);
  const activeAddons = effectiveAddons.filter((a) => selectedAddonIds.includes(a.id));

  const unitDelta =
    (activeVariant?.priceDelta || 0) +
    activeAddons.reduce((sum, a) => sum + a.priceDelta, 0);

  const unitPrice = previewItem ? previewItem.price + unitDelta : 0;
  const totalPrice = unitPrice * qty;

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const handleQuickNoteTap = (chip: string) => {
    setDishNote((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return chip;
      if (trimmed.toLowerCase().includes(chip.toLowerCase())) {
        // Toggle off chip cleanly if tapped again
        return trimmed
          .split(/\s*,\s*/)
          .filter((part) => part.toLowerCase() !== chip.toLowerCase())
          .join(', ');
      }
      const combined = `${trimmed}, ${chip}`;
      return combined.length <= 60 ? combined : trimmed;
    });
  };

  const handleAddCustomized = () => {
    if (!previewItem || !previewItem.isInStock) return;
    const isNonDefaultVariant =
      activeVariant && effectiveVariants && activeVariant.id !== effectiveVariants[0]?.id;

    addCustomizedToCart(previewItem.id, {
      variantLabel:
        isNonDefaultVariant || activeAddons.length > 0 || dishNote.trim()
          ? activeVariant?.label
          : undefined,
      addons: activeAddons.map((a) => a.label),
      customNote: dishNote.trim() || undefined,
      priceDelta: unitDelta,
      quantity: qty,
    });

    pushToast(
      shopOpen
        ? `Added ${qty}× ${previewItem.name}${unitDelta > 0 ? ' (Customized)' : ''} to cart!`
        : `Added ${qty}× ${previewItem.name} for Pre-Order!`,
      'success'
    );
    setPreviewItem(null);
  };

  const safePhotoIdx =
    galleryPhotos.length > 0 ? Math.min(activePhotoIdx, galleryPhotos.length - 1) : 0;

  const ServingIcon =
    previewItem?.category === 'Cold Coffee'
      ? Coffee
      : previewItem?.category === 'Birthday Cakes'
        ? Cake
        : Utensils;

  return (
    <AnimatePresence>
      {previewItem && config && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dish-preview-title"
          className="fixed inset-0 z-40 flex items-end justify-center p-0 sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setPreviewItem(null)}
            className="fixed inset-0 bg-[#1E1611]/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[26px] bg-[#FFFFFF] shadow-cafe-float sm:rounded-[24px]"
          >
            {/* Scroll-Revealed Compact Sticky Header — Prevents Close Button From Ever Overlapping Text */}
            <AnimatePresence>
              {showStickyBar && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.16 }}
                  className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 border-b border-[#EFECE6] bg-[#FFFFFF]/96 px-5 py-3 backdrop-blur-md"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <FssaiMark isVeg={previewItem.isVeg} />
                    <span className="truncate font-display text-base font-bold text-[#1E1611]">
                      {previewItem.name}
                    </span>
                    <span className="shrink-0 font-mono-num text-sm font-bold text-[#6B574B] tabular-nums">
                      {formatINR(unitPrice)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    aria-label="Close dish preview"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F2ECE3] text-[#1E1611] transition-colors hover:bg-[#ECE4D9] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Scrollable Dish Media + Product-Tailored Info & Customizer */}
            <div
              ref={scrollBodyRef}
              onScroll={(e) => setShowStickyBar(e.currentTarget.scrollTop > 180)}
              className="flex-1 overflow-y-auto"
            >
              {/* Photo Stage (Close Button Anchored Inside Photo Header) */}
              <div className="group relative">
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close dish preview"
                  className="absolute right-3.5 top-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#1E1611]/72 text-[#FFFFFF] backdrop-blur-sm transition-colors hover:bg-[#1E1611] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>

                {galleryPhotos.length > 1 ? (
                  <motion.div
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.14}
                    onDragEnd={(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
                      if (info.offset.x < -36 || info.velocity.x < -280) {
                        setActivePhotoIdx((safePhotoIdx + 1) % galleryPhotos.length);
                      } else if (info.offset.x > 36 || info.velocity.x > 280) {
                        setActivePhotoIdx(
                          (safePhotoIdx - 1 + galleryPhotos.length) % galleryPhotos.length
                        );
                      }
                    }}
                    className="relative aspect-[16/10] w-full cursor-grab overflow-hidden bg-[#F2ECE3] active:cursor-grabbing"
                  >
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={galleryPhotos[safePhotoIdx]}
                        src={galleryPhotos[safePhotoIdx]}
                        alt={`${previewItem.name} — view ${safePhotoIdx + 1}`}
                        draggable={false}
                        initial={{ opacity: 0.35, scale: 1.02 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.35 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        referrerPolicy="no-referrer"
                        className="h-full w-full select-none object-cover"
                      />
                    </AnimatePresence>

                    {/* Desktop-Only Hover Arrows (Mobile stays 100% Clean for Swipe) */}
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhotoIdx(
                          (safePhotoIdx - 1 + galleryPhotos.length) % galleryPhotos.length
                        )
                      }
                      aria-label="Previous dish photo"
                      className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1E1611]/65 text-[#FFFFFF] opacity-0 backdrop-blur-xs transition-opacity duration-150 hover:bg-[#1E1611] group-hover:opacity-100 sm:flex cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActivePhotoIdx((safePhotoIdx + 1) % galleryPhotos.length)
                      }
                      aria-label="Next dish photo"
                      className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1E1611]/65 text-[#FFFFFF] opacity-0 backdrop-blur-xs transition-opacity duration-150 hover:bg-[#1E1611] group-hover:opacity-100 sm:flex cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>

                    {/* Soft Bottom Fade + Minimal Centered Pagination Dots */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#1E1611]/50 to-transparent" />
                    <div
                      role="tablist"
                      aria-label="Dish photo gallery"
                      className="absolute inset-x-0 bottom-2.5 z-10 flex items-center justify-center gap-1.5"
                    >
                      {galleryPhotos.map((src, idx) => {
                        const isActive = idx === safePhotoIdx;
                        return (
                          <button
                            key={`${src.slice(0, 20)}-${idx}`}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            aria-label={`Photo ${idx + 1} of ${galleryPhotos.length}`}
                            onClick={() => setActivePhotoIdx(idx)}
                            className="flex h-6 items-center px-0.5 cursor-pointer"
                          >
                            <span
                              className={`block h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                                isActive
                                  ? 'w-5 bg-[#FFFFFF]'
                                  : 'w-1.5 bg-[#FFFFFF]/55 hover:bg-[#FFFFFF]/85'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : (
                  <DishVisual item={previewItem} size="modal" />
                )}
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6B574B]">
                    <FssaiMark isVeg={previewItem.isVeg} />
                    <span>{previewItem.isVeg ? 'Pure Veg' : 'Non-Veg'}</span>
                    <span aria-hidden="true" className="text-[#CFC3B5]">
                      ·
                    </span>
                    <span>{previewItem.category}</span>
                    {previewItem.isBestseller && (
                      <>
                        <span aria-hidden="true" className="text-[#CFC3B5]">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#B45309]">
                          <Star className="h-3 w-3 fill-[#B45309] text-[#B45309]" />
                          Bestseller
                        </span>
                      </>
                    )}
                  </div>

                  {/* Dish Title + Clear Base Price */}
                  <div className="mt-2 flex items-baseline justify-between gap-3">
                    <h2
                      id="dish-preview-title"
                      className="font-display text-2xl font-bold leading-tight text-[#1E1611]"
                    >
                      {previewItem.name}
                    </h2>
                    <span className="shrink-0 font-mono-num text-lg font-bold text-[#1E1611] tabular-nums">
                      {formatINR(previewItem.price)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-[#6B574B]">
                    {previewItem.description}
                  </p>

                  {/* Product-Appropriate Dish Details Strip */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-[#EFECE6] bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-[#6B574B]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#1E1611]">
                      <Clock3 className="h-3.5 w-3.5 text-[#D9531E]" />
                      {previewItem.prepTime || '10–15 mins'}
                    </span>
                    {previewItem.servingSize && (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#1E1611]">
                        <ServingIcon className="h-3.5 w-3.5 text-[#6B574B]" />
                        {previewItem.servingSize}
                      </span>
                    )}
                    {previewItem.spiceLevel && (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#1E1611]">
                        <Flame className="h-3.5 w-3.5 text-[#B45309]" />
                        {previewItem.spiceLevel} Spice
                      </span>
                    )}
                    {previewItem.isJainAvailable && (
                      <span className="font-semibold text-[#15803D]">
                        · Jain Prep Available
                      </span>
                    )}
                    {previewItem.isEggless && previewItem.category !== 'Birthday Cakes' && (
                      <span className="font-semibold text-[#15803D]">
                        · 100% Eggless
                      </span>
                    )}
                    {config.dietaryCue && (
                      <span className="font-medium text-[#6B574B]">
                        · {config.dietaryCue}
                      </span>
                    )}
                  </div>
                </div>

                {/* 1-Tap Size / Weight Variants */}
                {effectiveVariants && effectiveVariants.length > 0 && (
                  <div className="border-t border-[#EFECE6] pt-4">
                    <div className="mb-2.5 flex items-center justify-between">
                      <h3 className="text-xs font-bold tracking-wide text-[#1E1611] uppercase">
                        {effectiveVariantTitle}
                      </h3>
                      <span className="text-[11px] font-semibold text-[#6B574B]">Select 1</span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {effectiveVariants.map((variant) => {
                        const selected = selectedVariantId === variant.id;
                        return (
                          <motion.button
                            key={variant.id}
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedVariantId(variant.id)}
                            className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                              selected
                                ? 'border-[#D9531E] bg-[#FDF3EF] text-[#1E1611]'
                                : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#6B574B] hover:border-[#1E1611]/30'
                            }`}
                          >
                            <span className="text-xs font-semibold text-[#1E1611]">
                              {variant.label}
                            </span>
                            <span className="font-mono-num text-xs font-bold text-[#BE4516] tabular-nums">
                              {variant.priceDelta > 0
                                ? `+${formatINR(variant.priceDelta)}`
                                : 'Included'}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 1-Tap Add-ons */}
                {effectiveAddons.length > 0 && (
                  <div className="border-t border-[#EFECE6] pt-4">
                    <div className="mb-2.5 flex items-center justify-between">
                      <h3 className="text-xs font-bold tracking-wide text-[#1E1611] uppercase">
                        {config.addonTitle}
                      </h3>
                      <span className="text-[11px] text-[#6B574B]">Optional</span>
                    </div>

                    <div className="space-y-2">
                      {effectiveAddons.map((addon) => {
                        const checked = selectedAddonIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleAddon(addon.id)}
                            className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                              checked
                                ? 'border-[#D9531E] bg-[#FDF3EF]/80'
                                : 'border-[#EFECE6] bg-[#FAF7F2]/60 hover:border-[#DDD4C7]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                  checked
                                    ? 'border-[#D9531E] bg-[#D9531E] text-[#FFFFFF]'
                                    : 'border-[#CFC3B5] bg-[#FFFFFF]'
                                }`}
                              >
                                {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                              </span>
                              <span className="text-xs font-semibold text-[#1E1611]">
                                {addon.label}
                              </span>
                            </span>
                            <span className="font-mono-num text-xs font-semibold text-[#6B574B] tabular-nums">
                              {addon.priceDelta > 0 ? `+${formatINR(addon.priceDelta)}` : 'Free'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Product-Specific Preference / Cake Message Input with 1-Tap Chips */}
                <div className="border-t border-[#EFECE6] pt-4">
                  <label
                    htmlFor="dish-preference-note"
                    className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#1E1611]"
                  >
                    {config.allowCakeMessage ? (
                      <Cake className="h-3.5 w-3.5 text-[#D9531E]" />
                    ) : (
                      <MessageSquareText className="h-3.5 w-3.5 text-[#D9531E]" />
                    )}
                    {config.noteLabel}
                  </label>

                  {config.quickNotes.length > 0 && (
                    <div className="mb-2.5 flex flex-wrap gap-1.5">
                      {config.quickNotes.map((chip) => {
                        const isPicked = dishNote.toLowerCase().includes(chip.toLowerCase());
                        return (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => handleQuickNoteTap(chip)}
                            className={`inline-flex h-8 items-center rounded-lg border px-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                              isPicked
                                ? 'border-[#D9531E] bg-[#FDF3EF] text-[#BE4516]'
                                : 'border-[#DDD4C7] bg-[#FAF7F2] text-[#6B574B] hover:border-[#1E1611]/30 hover:text-[#1E1611]'
                            }`}
                          >
                            {isPicked ? '✓ ' : '+ '}
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <input
                    id="dish-preference-note"
                    type="text"
                    maxLength={config.allowCakeMessage ? 40 : 60}
                    value={dishNote}
                    onChange={(e) => setDishNote(e.target.value)}
                    placeholder={config.notePlaceholder}
                    className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FAF7F2]/60 px-3.5 text-sm text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>

                {!previewItem.isInStock && (
                  <p className="rounded-xl bg-[#FEE2E2]/80 px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]">
                    Currently sold out in our kitchen — check back shortly or explore similar dishes.
                  </p>
                )}
              </div>
            </div>

            {/* Pinned Sticky Action Bar (Hick's Law + Fitts's Law) */}
            <div className="flex items-center gap-3 border-t border-[#EFECE6] bg-[#FFFFFF] px-5 py-4 sm:px-6">
              {/* Qty Stepper */}
              <div className="inline-flex h-12 items-center rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-1">
                <button
                  type="button"
                  disabled={qty <= 1}
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease modal quantity"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-[#1E1611] hover:bg-[#EFECE6] disabled:opacity-35 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <motion.span
                  key={qty}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                  className="min-w-[26px] text-center font-mono-num text-sm font-bold text-[#1E1611] tabular-nums"
                >
                  {qty}
                </motion.span>
                <button
                  type="button"
                  disabled={qty >= MAX_ITEM_QTY}
                  onClick={() => setQty((prev) => Math.min(MAX_ITEM_QTY, prev + 1))}
                  aria-label="Increase modal quantity"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-[#1E1611] hover:bg-[#EFECE6] disabled:opacity-35 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <motion.button
                type="button"
                whileTap={previewItem.isInStock ? { scale: 0.97 } : undefined}
                disabled={!previewItem.isInStock}
                onClick={handleAddCustomized}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#D9531E] px-5 text-sm font-bold text-[#FFFFFF] shadow-cafe-float transition-colors hover:bg-[#BE4516] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <motion.span
                  key={totalPrice}
                  initial={{ opacity: 0.7, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className="tabular-nums"
                >
                  {!previewItem.isInStock
                    ? 'Out of Stock'
                    : !shopOpen
                      ? `Pre-Order · ${formatINR(totalPrice)}`
                      : `Add Item · ${formatINR(totalPrice)}`}
                </motion.span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
