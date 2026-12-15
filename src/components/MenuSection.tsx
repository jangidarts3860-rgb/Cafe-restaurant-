import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Clock3,
  Flame,
  Leaf,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext';
import { MenuCategory } from '../types/cafe';
import { UI_COPY } from '../utils/edgeGuards';
import { formatINR } from '../utils/whatsapp';
import { DishVisual, FssaiMark, QuantityControl } from './DishVisual';
import { HousePairingsRail, MenuIndexEntry, MenuQuickJumpFab } from './StorefrontExtras';

type FilterTab = 'All' | 'Bestsellers' | MenuCategory;

export function categoryAnchorId(category: MenuCategory): string {
  return `cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

export function MenuSection() {
  const {
    menuItems,
    categories,
    cartMap,
    addToCart,
    decrementCart,
    shopOpen,
    kitchenLoad,
    setPreviewItem,
    customerOrders,
    reorderPastOrder,
    locale,
  } = useCafe();
  const copy = UI_COPY[locale];

  const filterTabs = useMemo<FilterTab[]>(
    () => ['All', 'Bestsellers', ...categories],
    [categories]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [pureVegOnly, setPureVegOnly] = useState(false);
  const [jainOnly, setJainOnly] = useState(false);
  const [budgetOnly, setBudgetOnly] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>('All');

  const normalizedQuery = useMemo(
    () => searchQuery.trim().replace(/\s+/g, ' ').toLowerCase(),
    [searchQuery]
  );

  const lastOrder = customerOrders[0] || null;
  const hasSecondaryFilters = pureVegOnly || jainOnly || budgetOnly;

  const isNaturallyJainSafe = (item: (typeof menuItems)[number]) =>
    Boolean(item.isJainAvailable) ||
    item.category === 'Cold Coffee' ||
    item.category === 'Birthday Cakes';

  // Featured Bestsellers Highlight Row (top 3 visual signature dishes)
  const featuredBestsellers = useMemo(() => {
    return menuItems
      .filter((item) => item.isBestseller && (item.imageUrl || (item.images && item.images.length > 0)))
      .filter((item) => (pureVegOnly ? item.isVeg : true))
      .filter((item) => (jainOnly ? isNaturallyJainSafe(item) : true))
      .filter((item) => (budgetOnly ? item.price <= 120 : true))
      .filter((item) =>
        normalizedQuery
          ? `${item.name} ${item.description} ${item.category}`
              .toLowerCase()
              .includes(normalizedQuery)
          : true
      )
      .slice(0, 3);
  }, [menuItems, pureVegOnly, jainOnly, budgetOnly, normalizedQuery]);

  const effectiveActiveTab: FilterTab =
    activeTab === 'All' || activeTab === 'Bestsellers' || categories.includes(activeTab)
      ? activeTab
      : 'All';

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (pureVegOnly && !item.isVeg) return false;
      if (jainOnly && !isNaturallyJainSafe(item)) return false;
      if (budgetOnly && item.price > 120) return false;
      if (effectiveActiveTab === 'Bestsellers' && !item.isBestseller) return false;
      if (
        effectiveActiveTab !== 'All' &&
        effectiveActiveTab !== 'Bestsellers' &&
        item.category !== effectiveActiveTab
      ) {
        return false;
      }
      if (normalizedQuery) {
        const hay = `${item.name} ${item.description} ${item.category}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [effectiveActiveTab, menuItems, pureVegOnly, jainOnly, budgetOnly, normalizedQuery]);

  const hiddenNonVegCount = useMemo(() => {
    if (!pureVegOnly) return 0;
    return menuItems.filter((item) => {
      if (item.isVeg) return false;
      if (effectiveActiveTab === 'Bestsellers' && !item.isBestseller) return false;
      if (
        effectiveActiveTab !== 'All' &&
        effectiveActiveTab !== 'Bestsellers' &&
        item.category !== effectiveActiveTab
      ) {
        return false;
      }
      if (normalizedQuery) {
        const hay = `${item.name} ${item.description} ${item.category}`.toLowerCase();
        return hay.includes(normalizedQuery);
      }
      return true;
    }).length;
  }, [effectiveActiveTab, menuItems, normalizedQuery, pureVegOnly]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<MenuCategory, typeof filteredItems>();
    categories.forEach((cat) => {
      const items = filteredItems.filter((i) => i.category === cat);
      if (items.length > 0) {
        map.set(cat, items);
      }
    });
    // Safety fallback if any dish belongs to an unlisted category
    filteredItems.forEach((item) => {
      if (!map.has(item.category)) {
        const extra = filteredItems.filter((i) => i.category === item.category);
        if (extra.length > 0) map.set(item.category, extra);
      }
    });
    return Array.from(map.entries());
  }, [categories, filteredItems]);

  const categoryEntries = useMemo<MenuIndexEntry[]>(() => {
    const entries: MenuIndexEntry[] = [];
    categories.forEach((category) => {
      const matching = menuItems.filter(
        (m) =>
          m.category === category &&
          (pureVegOnly ? m.isVeg : true) &&
          (jainOnly ? isNaturallyJainSafe(m) : true) &&
          (budgetOnly ? m.price <= 120 : true)
      );
      if (matching.length === 0) return;
      const inStockCount = matching.filter((m) => m.isInStock).length;
      const minPrice = Math.min(...matching.map((m) => m.price));
      const photoDish =
        matching.find((m) => (m.images && m.images.length > 0) || m.imageUrl) || matching[0];
      const thumbUrl = photoDish.images?.[0] || photoDish.imageUrl || undefined;
      entries.push({
        category,
        count: matching.length,
        inStockCount,
        minPrice,
        thumbUrl,
      });
    });
    return entries;
  }, [categories, menuItems, pureVegOnly, jainOnly, budgetOnly]);

  const bestsellersCount = useMemo(() => {
    return menuItems.filter(
      (m) =>
        m.isBestseller &&
        (pureVegOnly ? m.isVeg : true) &&
        (jainOnly ? isNaturallyJainSafe(m) : true) &&
        (budgetOnly ? m.price <= 120 : true)
    ).length;
  }, [menuItems, pureVegOnly, jainOnly, budgetOnly]);

  const handleQuickJumpCategory = (category: MenuCategory) => {
    setSearchQuery('');
    setActiveTab('All');
    window.setTimeout(() => {
      const el = document.getElementById(categoryAnchorId(category));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleQuickJumpBestsellers = () => {
    setSearchQuery('');
    setActiveTab('Bestsellers');
    window.setTimeout(() => {
      const el = document.getElementById('menu-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const showHighlightRow =
    effectiveActiveTab === 'All' &&
    normalizedQuery === '' &&
    !hasSecondaryFilters &&
    featuredBestsellers.length > 0;

  return (
    <div id="menu-section" className="min-w-0 scroll-mt-16">
      {/* One-Tap Reorder Strip for Returning Customers */}
      {lastOrder && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-4 shadow-cafe-card"
        >
          <div className="min-w-0 flex-1">
            <p className="font-mono-num text-[11px] font-bold tracking-wider text-[#D9531E] uppercase">
              Quick Reorder · Last Order #ORD-{lastOrder.orderNumber}
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-[#1E1611]">
              {lastOrder.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => reorderPastOrder(lastOrder)}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#1E1611] px-4 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#2C1E16] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#F07447]" />
            Reorder · {formatINR(lastOrder.subtotal)}
          </motion.button>
        </motion.div>
      )}

      {/* Sticky Search, Dietary & Category Filter Toolbar (Leads Immediately Above Menu) */}
      <div className="sticky top-16 z-20 -mx-4 border-b border-[#EFECE6] bg-[#FAF7F2]/95 px-4 pb-3 pt-3 backdrop-blur-md sm:-mx-0 sm:rounded-2xl sm:border sm:px-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#877367]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label="Search menu dishes"
              className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] pl-10 pr-10 text-sm text-[#1E1611] placeholder:text-[#877367] transition-colors focus:border-[#D9531E] focus:outline-none focus:ring-2 focus:ring-[#D9531E]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#6B574B] hover:bg-[#F2ECE3] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Dietary & Budget Quick Filters (Clean 44px Tactile Buttons) */}
          <div className="scrollbar-none flex items-center gap-2 overflow-x-auto pb-0.5 sm:pb-0">
            <motion.button
              type="button"
              role="switch"
              aria-checked={pureVegOnly}
              whileTap={{ scale: 0.96 }}
              onClick={() => setPureVegOnly((prev) => !prev)}
              className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                pureVegOnly
                  ? 'border-[#15803D] bg-[#DCFCE7]/75 text-[#15803D]'
                  : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#1E1611] hover:bg-[#F2ECE3]/60'
              }`}
            >
              <FssaiMark isVeg />
              <span>{copy.pureVegOnly}</span>
            </motion.button>

            <motion.button
              type="button"
              aria-pressed={jainOnly}
              whileTap={{ scale: 0.96 }}
              onClick={() => setJainOnly((prev) => !prev)}
              className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                jainOnly
                  ? 'border-[#15803D] bg-[#DCFCE7]/75 text-[#15803D]'
                  : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#6B574B] hover:text-[#1E1611]'
              }`}
            >
              <Leaf className="h-3.5 w-3.5 shrink-0" />
              <span>{copy.jainFriendly}</span>
            </motion.button>

            <motion.button
              type="button"
              aria-pressed={budgetOnly}
              whileTap={{ scale: 0.96 }}
              onClick={() => setBudgetOnly((prev) => !prev)}
              className={`inline-flex h-11 shrink-0 items-center rounded-xl border px-3 font-mono-num text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                budgetOnly
                  ? 'border-[#D9531E] bg-[#FDF3EF] text-[#BE4516]'
                  : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#6B574B] hover:text-[#1E1611]'
              }`}
            >
              {copy.under120}
            </motion.button>
          </div>
        </div>

        {/* Horizontal Category Tabs (40px touch height + sliding layoutId) */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="scrollbar-none mt-3 flex items-center gap-2 overflow-x-auto pb-0.5"
        >
          {filterTabs.map((tab) => {
            const isActive = effectiveActiveTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab)}
                className={`relative h-10 shrink-0 rounded-full px-4 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'text-[#FAF7F2]'
                    : 'border border-[#EFECE6] bg-[#FFFFFF] text-[#6B574B] hover:border-[#1E1611]/25 hover:text-[#1E1611]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-menu-tab-pill"
                    transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[#1E1611]"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            );
          })}
        </div>

        {/* Live Filter Feedback Micro-Bar */}
        <AnimatePresence initial={false}>
          {(hasSecondaryFilters || normalizedQuery || effectiveActiveTab !== 'All') && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#EFECE6] pt-2 text-[11px] text-[#6B574B]"
            >
              <span className="font-mono-num tabular-nums">
                Showing <strong className="text-[#1E1611]">{filteredItems.length}</strong>{' '}
                {filteredItems.length === 1 ? 'dish' : 'dishes'}
                {effectiveActiveTab !== 'All' ? ` in ${effectiveActiveTab}` : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPureVegOnly(false);
                  setJainOnly(false);
                  setBudgetOnly(false);
                  setActiveTab('All');
                }}
                className="font-semibold text-[#D9531E] hover:underline cursor-pointer"
              >
                Reset
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bestsellers Highlight Row (3 Visual Signature Cards with Scroll Reveal) */}
      {showHighlightRow && (
        <div className="mt-7">
          <div className="mb-3.5 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-[#1E1611] sm:text-2xl">
                Jhunjhunu Bestsellers
              </h2>
              <p className="mt-0.5 text-xs text-[#6B574B]">
                Customer favourites · Tap any dish to customize
              </p>
            </div>
            <span className="font-mono-num text-xs text-[#6B574B] tabular-nums">
              {featuredBestsellers.length} picks
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {featuredBestsellers.map((item, idx) => {
              const qty = cartMap[item.id] || 0;
              return (
                <motion.article
                  key={`featured-${item.id}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.05, duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setPreviewItem(item)}
                  className="group relative isolate flex cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[#EFECE6] bg-[#FFFFFF] shadow-cafe-card transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-[#DDD4C7]"
                >
                  <DishVisual item={item} size="featured" />

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
                      <FssaiMark isVeg={item.isVeg} />
                      <span aria-hidden="true" className="text-[#CFC3B5]">
                        ·
                      </span>
                      <Star className="h-3 w-3 fill-[#B45309] text-[#B45309]" />
                      <span>Bestseller</span>
                    </div>

                    <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-[#1E1611]">
                      {item.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6B574B]">
                      {item.description}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
                      <span className="font-mono-num text-base font-bold text-[#1E1611] tabular-nums">
                        {formatINR(item.price)}
                      </span>
                      <QuantityControl
                        quantity={qty}
                        isInStock={item.isInStock}
                        shopOpen={shopOpen}
                        onAdd={() => addToCart(item.id)}
                        onDecrement={() => decrementCart(item.id)}
                        compact
                      />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      )}

      {/* Photo-Led House Pairings (Only on clean default browse, replaces SaaS text combo cards) */}
      {showHighlightRow && <HousePairingsRail />}

      {/* Categorized All Menu Feed */}
      <div className="mt-9 space-y-9">
        {groupedByCategory.length === 0 ? (
          <div className="rounded-[20px] border border-[#EFECE6] bg-[#FFFFFF] px-6 py-12 text-center shadow-cafe-card">
            <p className="font-display text-xl font-bold text-[#1E1611]">
              No dishes found{searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}
            </p>
            {hiddenNonVegCount > 0 ? (
              <p className="mt-1.5 text-sm text-[#6B574B]">
                {hiddenNonVegCount} Non-Veg{' '}
                {hiddenNonVegCount === 1 ? 'dish matches' : 'dishes match'} your search, currently hidden because <strong>Pure Veg</strong> is on.
              </p>
            ) : (
              <p className="mt-1.5 text-sm text-[#6B574B]">
                Try searching for Cold Coffee, Burger, Pizza, or reset your active dietary filters.
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {hiddenNonVegCount > 0 && (
                <button
                  type="button"
                  onClick={() => setPureVegOnly(false)}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-[#D9531E] px-5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#BE4516] active:scale-[0.97] cursor-pointer"
                >
                  Turn Off Pure Veg Filter
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPureVegOnly(false);
                  setJainOnly(false);
                  setBudgetOnly(false);
                  setActiveTab('All');
                }}
                className={`inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold active:scale-[0.97] cursor-pointer ${
                  hiddenNonVegCount > 0
                    ? 'border border-[#DDD4C7] bg-[#FAF7F2] text-[#1E1611] hover:bg-[#F2ECE3]'
                    : 'bg-[#D9531E] text-[#FFFFFF] hover:bg-[#BE4516]'
                }`}
              >
                Clear All Filters
              </button>
            </div>
          </div>
        ) : (
          groupedByCategory.map(([category, items]) => (
            <div
              key={category}
              id={categoryAnchorId(category)}
              className="scroll-mt-48 sm:scroll-mt-44"
            >
              <div className="mb-3.5 flex items-baseline justify-between border-b border-[#EFECE6] pb-2">
                <h2 className="font-display text-xl font-bold tracking-tight text-[#1E1611]">
                  {category}
                </h2>
                <span className="font-mono-num text-xs font-medium text-[#6B574B] tabular-nums">
                  {items.length} {items.length === 1 ? 'dish' : 'dishes'}
                </span>
              </div>

              <motion.div
                key={`${activeTab}-${pureVegOnly}-${jainOnly}-${budgetOnly}-${category}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 gap-3.5"
              >
                {items.map((item) => {
                  const qty = cartMap[item.id] || 0;
                  return (
                    <article
                      key={item.id}
                      onClick={() => setPreviewItem(item)}
                      className={`group relative isolate flex cursor-pointer items-start justify-between gap-4 rounded-[20px] border border-[#EFECE6] bg-[#FFFFFF] p-4 shadow-cafe-card transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-[#DDD4C7] ${
                        !item.isInStock ? 'bg-[#FAF7F2]/60' : ''
                      }`}
                    >
                      {/* Left Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <FssaiMark isVeg={item.isVeg} />
                          {item.isBestseller && (
                            <>
                              <span aria-hidden="true" className="text-[#CFC3B5]">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                                <Star className="h-3 w-3 fill-[#B45309] text-[#B45309]" />
                                Bestseller
                              </span>
                            </>
                          )}
                          {item.spiceLevel && item.isInStock && (
                            <>
                              <span aria-hidden="true" className="text-[#CFC3B5]">
                                ·
                              </span>
                              <span
                                className={`inline-flex items-center gap-0.5 font-medium ${
                                  item.spiceLevel === 'Spicy'
                                    ? 'text-[#B91C1C]'
                                    : 'text-[#6B574B]'
                                }`}
                              >
                                <Flame className="h-3 w-3" />
                                {item.spiceLevel}
                              </span>
                            </>
                          )}
                          {item.isJainAvailable &&
                            item.isInStock &&
                            item.category !== 'Cold Coffee' &&
                            item.category !== 'Birthday Cakes' && (
                              <>
                                <span aria-hidden="true" className="text-[#CFC3B5]">
                                  ·
                                </span>
                                <span className="font-medium text-[#15803D]">Jain Option</span>
                              </>
                            )}
                          {item.isEggless && item.isInStock && (
                            <>
                              <span aria-hidden="true" className="text-[#CFC3B5]">
                                ·
                              </span>
                              <span className="font-medium text-[#15803D]">100% Eggless</span>
                            </>
                          )}
                          {!item.isInStock && (
                            <>
                              <span aria-hidden="true" className="text-[#CFC3B5]">
                                ·
                              </span>
                              <span className="font-semibold text-[#B91C1C]">
                                Currently Unavailable
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="mt-1.5 line-clamp-2 text-base font-semibold leading-snug text-[#1E1611]">
                          {item.name}
                        </h3>

                        <p className="mt-1 line-clamp-2 text-sm text-[#6B574B]">
                          {item.description}
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                          <span className="font-mono-num text-[15px] font-bold text-[#1E1611] tabular-nums">
                            {formatINR(item.price)}
                          </span>
                          {item.servingSize && (
                            <span className="text-xs text-[#6B574B]">
                              · {item.servingSize}
                            </span>
                          )}
                          {item.prepTime && item.isInStock && (
                            <span className="inline-flex items-center gap-1 text-xs text-[#6B574B]">
                              · <Clock3 className="h-3 w-3" />
                              {kitchenLoad === 'rush' ? `${item.prepTime} (+10m rush)` : item.prepTime}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right Media + Overlapping 44px Action Control + Customisable Signifier */}
                      <div className="flex shrink-0 flex-col items-center">
                        <DishVisual item={item} size="card" />
                        <div className="relative -mt-4 z-[1]">
                          <QuantityControl
                            quantity={qty}
                            isInStock={item.isInStock}
                            shopOpen={shopOpen}
                            onAdd={() => addToCart(item.id)}
                            onDecrement={() => decrementCart(item.id)}
                          />
                        </div>
                        {item.isInStock && (
                          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#6B574B] group-hover:text-[#BE4516]">
                            <SlidersHorizontal className="h-2.5 w-2.5" />
                            Customisable
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </motion.div>
            </div>
          ))
        )}
      </div>

      {/* Floating Quick-Jump Menu FAB & Rich Cafe Menu Index Sheet */}
      <MenuQuickJumpFab
        categories={categoryEntries}
        bestsellersCount={bestsellersCount}
        activeCategory={effectiveActiveTab}
        hasActiveFilters={hasSecondaryFilters}
        onSelectCategory={handleQuickJumpCategory}
        onSelectBestsellers={handleQuickJumpBestsellers}
      />
    </div>
  );
}
