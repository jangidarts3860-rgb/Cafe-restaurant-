import { useEffect, useState } from 'react';
import { AnimatePresence, motion, PanInfo, useReducedMotion } from 'motion/react';
import { ArrowDown, CalendarHeart } from 'lucide-react';
import { useCafe } from '../context/CafeContext';
import { HERO_SHOWCASE_SLIDES, VISUAL_CATEGORY_STRIP } from '../data/seedData';
import { MenuCategory } from '../types/cafe';
import { UI_COPY } from '../utils/edgeGuards';
import { formatINR } from '../utils/whatsapp';
import { CafeImage } from './CafeImage';
import { categoryAnchorId } from './MenuSection';

const SLIDE_INTERVAL_MS = 6000;

function isSlowConnection(): boolean {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const conn = nav.connection;
  if (!conn) return false;
  return Boolean(conn.saveData || (conn.effectiveType && /2g/i.test(conn.effectiveType)));
}

export function HeroAndTrust() {
  const { setIsPartyModalOpen, settings, locale, shopOpen } = useCafe();

  const copy = UI_COPY[locale];
  const prefersReducedMotion = useReducedMotion();

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeSlide = HERO_SHOWCASE_SLIDES[activeSlideIdx] || HERO_SHOWCASE_SLIDES[0];

  // Calm crossfade between cafe frames (pauses on hover, reduced motion, or slow 2G/Save-Data)
  useEffect(() => {
    if (isPaused || prefersReducedMotion || isSlowConnection()) return;
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % HERO_SHOWCASE_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  // Gently warm next slide on standard connections so transitions never stall
  useEffect(() => {
    if (isSlowConnection()) return;
    const nextSlide = HERO_SHOWCASE_SLIDES[(activeSlideIdx + 1) % HERO_SHOWCASE_SLIDES.length];
    if (!nextSlide) return;
    const preloader = new Image();
    preloader.src = nextSlide.imageUrl;
  }, [activeSlideIdx]);

  const handleHeroSwipe = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -42 || info.velocity.x < -280) {
      setActiveSlideIdx((prev) => (prev + 1) % HERO_SHOWCASE_SLIDES.length);
    } else if (info.offset.x > 42 || info.velocity.x > 280) {
      setActiveSlideIdx(
        (prev) => (prev - 1 + HERO_SHOWCASE_SLIDES.length) % HERO_SHOWCASE_SLIDES.length
      );
    }
  };

  const scrollToMenu = () => {
    const el = document.getElementById('menu-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToCategory = (category: MenuCategory) => {
    const anchor = document.getElementById(categoryAnchorId(category));
    if (anchor) {
      anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      scrollToMenu();
    }
  };

  return (
    <section
      id="top"
      className="w-full border-b border-[#EFECE6] bg-[#FAF7F2]"
      aria-label="The Brew & Bite Cafe editorial welcome"
    >
      {/* UNIFIED EDITORIAL HERO: Unobstructed Photography Frame + Razor-Sharp Paper Typography */}
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 items-center gap-5 sm:gap-7 lg:grid-cols-12 lg:gap-12">
          {/* Photography Showcase — Top on Mobile, Right on Desktop (Zero text overlapping subjects) */}
          <div
            className="order-1 lg:order-2 lg:col-span-7"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            <div className="relative overflow-hidden rounded-[22px] bg-[#1E1611] shadow-cafe-card sm:rounded-[24px]">
              <motion.div
                drag={prefersReducedMotion ? false : 'x'}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.12}
                onDragEnd={handleHeroSwipe}
                className="relative aspect-[16/10] w-full cursor-grab overflow-hidden active:cursor-grabbing"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeSlide.id}
                    src={activeSlide.imageUrl}
                    alt={activeSlide.imageAlt}
                    draggable={false}
                    loading="eager"
                    decoding="sync"
                    fetchPriority={activeSlideIdx === 0 ? 'high' : 'auto'}
                    referrerPolicy="no-referrer"
                    initial={prefersReducedMotion ? { opacity: 0.85 } : { opacity: 0.5, scale: 1.02 }}
                    animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0.85 } : { opacity: 0.5 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full select-none object-cover object-center will-change-transform"
                  />
                </AnimatePresence>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1E1611]/70 to-transparent"
                />

                {/* Quiet Scene Caption + Minimal Pagination Dots */}
                <div className="absolute inset-x-4 bottom-3 z-10 flex items-center justify-between gap-3 sm:inset-x-5 sm:bottom-4">
                  <span className="text-xs font-medium tracking-wide text-[#FAF7F2]">
                    {activeSlide.chapter}
                  </span>

                  <div
                    role="tablist"
                    aria-label="Cafe showcase photos"
                    className="flex items-center gap-1.5"
                  >
                    {HERO_SHOWCASE_SLIDES.map((slide, idx) => (
                      <button
                        key={`hero-dot-${slide.id}`}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeSlideIdx}
                        onClick={() => setActiveSlideIdx(idx)}
                        aria-label={`Show ${slide.chapter}`}
                        className="flex h-6 items-center px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF] cursor-pointer"
                      >
                        <span
                          className={`block h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                            idx === activeSlideIdx
                              ? 'w-5 bg-[#FFFFFF]'
                              : 'w-1.5 bg-[#FFFFFF]/50 hover:bg-[#FFFFFF]/85'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Editorial Typography & Dual CTAs — Directly Below Photo on Mobile, Left on Desktop */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <p className="text-xs font-semibold text-[#BE4516]">
              Mandawa Mod, {settings.city} · 100% Eggless Bakery
            </p>

            <h1
              className="font-display mt-2 text-[28px] font-bold leading-[1.1] tracking-tight text-[#1E1611] sm:text-4xl lg:mt-3 lg:text-[46px] lg:leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Freshly brewed coffee &amp; handcrafted plates.
            </h1>

            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#6B574B] lg:mt-4 lg:text-[15px]">
              Cold brews, wood-crisp pizzas &amp; eggless cakes — made fresh at our espresso bar or delivered warm across {settings.city}.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3 lg:mt-7">
              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.96 }}
                onClick={scrollToMenu}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#D9531E] px-5 text-sm font-semibold text-[#FFFFFF] shadow-cafe-float transition-colors hover:bg-[#BE4516] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
              >
                <span>{shopOpen ? copy.orderFood : copy.schedulePreOrder}</span>
                <ArrowDown className="h-4 w-4 shrink-0" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setIsPartyModalOpen(true)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#1E1611] transition-colors hover:border-[#1E1611]/35 hover:bg-[#F2ECE3]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] whitespace-nowrap cursor-pointer"
              >
                <CalendarHeart className="h-4 w-4 shrink-0 text-[#D9531E]" />
                <span>{copy.bookTable}</span>
              </motion.button>
            </div>

            <p className="mt-5 hidden border-t border-[#EFECE6] pt-4 text-xs leading-relaxed text-[#6B574B] lg:mt-7 lg:block">
              Separate Veg Kitchen · Free local delivery above{' '}
              <span className="font-mono-num font-semibold text-[#1E1611] tabular-nums">
                {formatINR(settings.freeDeliveryThreshold)}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* VISUAL CATEGORY QUICK-BRIDGE (All 5 Categories Fit Cleanly Without Clipping on Mobile) */}
      <div className="border-t border-[#EFECE6] bg-[#FFFFFF]">
        <div className="mx-auto max-w-7xl px-3 py-3.5 sm:px-6 sm:py-4 lg:px-8">
          <div className="grid grid-cols-5 gap-1.5 sm:flex sm:items-center sm:justify-start sm:gap-7">
            {VISUAL_CATEGORY_STRIP.map((cat) => (
              <motion.button
                key={cat.category}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => scrollToCategory(cat.category)}
                className="group flex flex-col items-center gap-1.5 rounded-2xl p-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] cursor-pointer"
              >
                <span className="h-13 w-13 overflow-hidden rounded-full border border-[#EFECE6] bg-[#F2ECE3] p-0.5 transition-colors group-hover:border-[#D9531E] sm:h-16 sm:w-16">
                  <CafeImage
                    src={cat.imageUrl}
                    alt={cat.category}
                    wrapperClassName="relative h-full w-full overflow-hidden rounded-full"
                    className="h-full w-full rounded-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </span>
                <span className="max-w-full truncate text-[11px] font-semibold text-[#1E1611] transition-colors group-hover:text-[#BE4516] sm:text-xs">
                  {cat.shortLabel}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
