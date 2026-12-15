import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarHeart,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  ExternalLink,
  Instagram,
  MapPin,
  Phone,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext';
import { AMBIENCE_GALLERY, CUSTOMER_REVIEWS } from '../data/seedData';
import { PartyInquiry } from '../types/cafe';
import { CafeImage } from './CafeImage';
import { CafeLogo } from './CafeLogo';
import {
  copyTextSafely,
  getTodayISODate,
  isValidIndianPhone,
  normalizeIndianPhone,
  useBodyScrollLock,
  useEscapeKey,
} from '../utils/edgeGuards';
import {
  buildPartyWhatsAppMessage,
  buildPartyWhatsAppUrl,
} from '../utils/whatsapp';

export function AmbiencePartyAndFooter() {
  const { setIsPartyModalOpen, navigate, settings } = useCafe();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [ownerTapCount, setOwnerTapCount] = useState(0);

  // Silent private owner shortcut: 5 quick taps on copyright opens /admin without exposing any button to customers
  useEffect(() => {
    if (ownerTapCount === 0) return;
    if (ownerTapCount >= 5) {
      setOwnerTapCount(0);
      navigate('/admin');
      return;
    }
    const timer = window.setTimeout(() => setOwnerTapCount(0), 2500);
    return () => window.clearTimeout(timer);
  }, [ownerTapCount, navigate]);

  const isLightboxOpen = lightboxIndex !== null;
  const lightboxPhoto = lightboxIndex !== null ? AMBIENCE_GALLERY[lightboxIndex] : null;

  useBodyScrollLock(isLightboxOpen);
  useEscapeKey(isLightboxOpen, () => setLightboxIndex(null));

  // Edge Case #38: ArrowLeft / ArrowRight keyboard navigation inside gallery lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % AMBIENCE_GALLERY.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + AMBIENCE_GALLERY.length) % AMBIENCE_GALLERY.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex]);

  return (
    <>
      {/* Inside Our Cafe — Asymmetric Editorial Bento Collage & Party Spread */}
      <section className="border-t border-[#EFECE6] bg-[#FFFFFF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#BE4516]">
                Inside Our Cafe
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#1E1611] sm:text-3xl">
                Cozy Corners &amp; Coffee Bar
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#6B574B]">
              Quiet seating for coffee catch-ups, work sessions, and family dinners.
            </p>
          </div>

          {/* Asymmetric Magazine Bento Collage */}
          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:grid-rows-2">
            {AMBIENCE_GALLERY.map((photo, idx) => {
              const spanClass =
                idx === 0
                  ? 'sm:col-span-2 lg:col-span-6 lg:row-span-2 min-h-[250px] sm:min-h-[320px] lg:min-h-[420px]'
                  : idx === 1
                    ? 'sm:col-span-2 lg:col-span-6 min-h-[200px] lg:min-h-[203px]'
                    : 'lg:col-span-3 min-h-[195px] lg:min-h-[203px]';

              return (
                <motion.button
                  key={photo.id}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.38, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`View ${photo.title}`}
                  className={`group relative overflow-hidden rounded-[22px] bg-[#1E1611] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] focus-visible:ring-offset-2 cursor-pointer ${spanClass}`}
                >
                  <CafeImage
                    src={photo.imageUrl}
                    alt={photo.title}
                    darkSurface
                    wrapperClassName="absolute inset-0 h-full w-full overflow-hidden"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1611]/88 via-[#1E1611]/25 to-transparent"
                  />
                  <div className="relative z-10 flex h-full flex-col justify-end p-4 sm:p-5">
                    <h3
                      className={`font-display font-bold text-[#FFFFFF] ${
                        idx === 0 ? 'text-xl sm:text-2xl' : 'text-base'
                      }`}
                    >
                      {photo.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 max-w-md text-xs leading-relaxed text-[#FAF7F2]/90">
                      {photo.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Photo-Paired Birthday & Group Table Reservation Spread */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 overflow-hidden rounded-3xl bg-[#1E1611] text-[#FAF7F2] lg:grid lg:grid-cols-12"
          >
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-7 lg:p-10">
              <p className="text-xs font-semibold tracking-wide text-[#FAE2D8]">
                Birthdays · Anniversaries · Group Tables
              </p>
              <h3
                className="font-display mt-2 text-2xl font-bold leading-snug text-[#FFFFFF] sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                Host a Birthday or Group Table in {settings.city}
              </h3>
              <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#CFC3B5]">
                Book seating for 6–35 guests with freshly baked 100% eggless truffle cakes prepared to order.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setIsPartyModalOpen(true)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#D9531E] px-6 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#BE4516] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07447] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E1611] whitespace-nowrap cursor-pointer"
                >
                  <CalendarHeart className="h-4 w-4" />
                  Reserve Party Table
                </motion.button>
              </div>
            </div>

            {AMBIENCE_GALLERY[2] && (
              <div className="relative min-h-[210px] lg:col-span-5 lg:min-h-full">
                <CafeImage
                  src={AMBIENCE_GALLERY[2].imageUrl}
                  alt="Warm evening lighting and celebration seating at The Brew & Bite Cafe"
                  darkSurface
                  wrapperClassName="h-full w-full overflow-hidden"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1611]/65 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#1E1611] lg:via-[#1E1611]/15 lg:to-transparent"
                />
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Customer Love — Editorial Pull-Quotes */}
      <section className="border-t border-[#EFECE6] bg-[#FAF7F2] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#BE4516]">
                Guest Reviews
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#1E1611] sm:text-3xl">
                Loved Across {settings.city}
              </h2>
            </div>

            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E1611]">
              <Star className="h-4 w-4 fill-[#B45309] text-[#B45309]" />
              <span className="tabular-nums">4.8 ★</span>
              <span className="font-normal text-[#6B574B]">
                · 320+ Google reviews
              </span>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 divide-y divide-[#DDD4C7] border-y border-[#DDD4C7] md:grid-cols-3 md:divide-x md:divide-y-0">
            {CUSTOMER_REVIEWS.map((review, idx) => (
              <motion.blockquote
                key={review.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.36, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between py-6 md:px-7 md:py-7 first:md:pl-0 last:md:pr-0"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#B45309]" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className="h-3.5 w-3.5 fill-[#B45309] text-[#B45309]"
                      />
                    ))}
                  </div>
                  <p className="font-display mt-3.5 text-lg font-medium leading-snug text-[#1E1611]">
                    “{review.quote}”
                  </p>
                </div>

                <footer className="mt-4 text-xs text-[#6B574B]">
                  <span className="font-semibold text-[#1E1611]">{review.author}</span>
                  {' · '}
                  <span>{review.area}</span>
                  {' · '}
                  <span>{review.orderedItem}</span>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Espresso Editorial Footer (#1E1611) */}
      <footer className="border-t border-[#3E322B] bg-[#1E1611] pb-28 pt-12 text-[#FAF7F2] sm:pt-14 lg:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Brand Identity & Location Row */}
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-start gap-3.5">
              <CafeLogo variant="dark" className="mt-0.5 h-11 w-11" />
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#FFFFFF]">
                  {settings.shortName}
                </h2>
                <p className="mt-1.5 flex items-start gap-2 text-sm leading-relaxed text-[#CFC3B5]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F07447]" />
                  <span>{settings.address}</span>
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#3E322B] bg-[#28201B] px-3.5 py-2 text-xs font-medium text-[#FAF7F2] lg:self-end">
              <Clock3 className="h-3.5 w-3.5 shrink-0 text-[#F07447]" />
              <span>{settings.openingHours}</span>
            </div>
          </div>

          {/* Structured 3-Tile Direct Action Grid (Zero ragged pills) */}
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-[#3E322B] bg-[#28201B] px-4 py-3 transition-colors hover:border-[#F07447]/60 hover:bg-[#332923] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07447]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E1611] text-[#F07447]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium text-[#CFC3B5]">Directions</span>
                  <span className="block truncate text-sm font-semibold text-[#FFFFFF]">
                    Open in Google Maps
                  </span>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#CFC3B5] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F07447]" />
            </a>

            <a
              href={`tel:+91${settings.callNumber}`}
              className="group flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-[#3E322B] bg-[#28201B] px-4 py-3 transition-colors hover:border-[#F07447]/60 hover:bg-[#332923] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07447]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E1611] text-[#F07447]">
                  <Phone className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium text-[#CFC3B5]">Call Cafe</span>
                  <span className="font-mono-num block truncate text-sm font-semibold text-[#FFFFFF] tabular-nums">
                    +91 {settings.callNumber}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#CFC3B5] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F07447]" />
            </a>

            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-[#3E322B] bg-[#28201B] px-4 py-3 transition-colors hover:border-[#F07447]/60 hover:bg-[#332923] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07447]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E1611] text-[#F07447]">
                  <Instagram className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium text-[#CFC3B5]">Instagram</span>
                  <span className="block truncate text-sm font-semibold text-[#FFFFFF]">
                    @brewandbite.jhunjhunu
                  </span>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#CFC3B5] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F07447]" />
            </a>
          </div>

          {/* Bottom Legal & FSSAI Ledger (Stealth 5-tap on copyright for private owner access) */}
          <div className="mt-8 flex flex-col gap-2 border-t border-[#3E322B] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p
              onClick={() => setOwnerTapCount((prev) => prev + 1)}
              className="select-none text-xs text-[#CFC3B5]"
            >
              © {new Date().getFullYear()} {settings.shortName}
            </p>
            <p className="font-mono-num text-xs text-[#CFC3B5] tabular-nums">
              FSSAI Lic. No. {settings.fssai}
            </p>
          </div>
        </div>
      </footer>

      {/* Ambience Lightbox Modal with Arrow Navigation */}
      <AnimatePresence>
        {lightboxPhoto && lightboxIndex !== null && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxPhoto.title}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxIndex(null)}
              className="fixed inset-0 bg-[#1E1611]/88 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl bg-[#1E1611] shadow-cafe-float"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo preview"
                className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#1E1611]/80 text-[#FFFFFF] hover:bg-[#1E1611] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07447] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + AMBIENCE_GALLERY.length) % AMBIENCE_GALLERY.length
                  )
                }
                aria-label="Previous ambience photo"
                className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#1E1611]/80 text-[#FFFFFF] hover:bg-[#1E1611] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07447] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % AMBIENCE_GALLERY.length)
                }
                aria-label="Next ambience photo"
                className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#1E1611]/80 text-[#FFFFFF] hover:bg-[#1E1611] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07447] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <CafeImage
                src={lightboxPhoto.imageUrl}
                alt={lightboxPhoto.title}
                priority
                darkSurface
                wrapperClassName="aspect-[16/10] max-h-[70dvh] w-full overflow-hidden"
                className="h-full w-full object-cover"
              />
              <div className="flex items-center justify-between gap-4 p-4 text-[#FAF7F2]">
                <div>
                  <h3 className="font-display text-lg font-bold">{lightboxPhoto.title}</h3>
                  <p className="mt-0.5 text-xs text-[#CFC3B5]">{lightboxPhoto.subtitle}</p>
                </div>
                <span className="shrink-0 font-mono-num text-xs text-[#CFC3B5] tabular-nums">
                  {lightboxIndex + 1} / {AMBIENCE_GALLERY.length}
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export function PartyBookingModal() {
  const { isPartyModalOpen, setIsPartyModalOpen, settings, guestProfile, pushToast } = useCafe();
  const todayISO = getTodayISODate();

  const [form, setForm] = useState<PartyInquiry>({
    name: guestProfile.name || '',
    phone: guestProfile.phone || '',
    occasion: 'Birthday Party',
    date: todayISO,
    time: '07:00 PM',
    guests: '8',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedInquiry, setSubmittedInquiry] = useState<PartyInquiry | null>(null);
  const [copied, setCopied] = useState(false);

  useBodyScrollLock(isPartyModalOpen);
  useEscapeKey(isPartyModalOpen, () => handleClose());

  const handleClose = () => {
    setIsPartyModalOpen(false);
    setSubmittedInquiry(null);
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Enter your name for the table reservation.';
    }
    const cleanPhone = normalizeIndianPhone(form.phone);
    if (!isValidIndianPhone(cleanPhone)) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6–9).';
    }
    // Edge Case #36: Reject missing or past dates
    if (!form.date || form.date < todayISO) {
      nextErrors.date = 'Choose today or a future date.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setSubmittedInquiry({
      ...form,
      name: form.name.trim(),
      phone: cleanPhone,
      notes: form.notes.trim(),
    });
    pushToast('WhatsApp table inquiry summary ready!', 'success');
  };

  const summaryText = submittedInquiry
    ? buildPartyWhatsAppMessage(submittedInquiry, settings)
    : '';
  const waUrl = submittedInquiry ? buildPartyWhatsAppUrl(submittedInquiry, settings) : '#';

  const handleCopySummary = async () => {
    const ok = await copyTextSafely(summaryText);
    setCopied(true);
    pushToast(
      ok ? 'Booking summary copied to clipboard.' : 'Select and copy the summary above.',
      ok ? 'success' : 'info'
    );
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isPartyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Birthday and Group Table Booking"
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#1E1611]/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FAF7F2] shadow-cafe-sheet sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE6] bg-[#FFFFFF] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF3EF] text-[#D9531E]">
                  <CalendarHeart className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1E1611]">
                    Book a Table or Party
                  </h2>
                  <p className="text-xs text-[#6B574B]">
                    Instant confirmation on WhatsApp · {settings.shortName}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close booking modal"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2ECE3] text-[#1E1611] hover:bg-[#ECE4D9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submittedInquiry ? (
              <div className="space-y-4 overflow-y-auto p-5">
                <p className="text-sm text-[#6B574B]">
                  Your party reservation summary is ready. Send it to the cafe on WhatsApp to lock your table:
                </p>
                <div className="rounded-2xl border border-[#15803D]/25 bg-[#F0F7F1] p-4">
                  <pre className="whitespace-pre-wrap break-words font-mono-num text-xs leading-relaxed text-[#1E1611]">
                    {summaryText}
                  </pre>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D9531E] px-4 text-sm font-semibold text-[#FFFFFF] hover:bg-[#BE4516] cursor-pointer"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied!' : 'Copy Booking Slip'}
                  </button>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 text-sm font-semibold text-[#FFFFFF] hover:opacity-92"
                  >
                    Send on WhatsApp
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4 overflow-y-auto p-5">
                {/* Occasion selector */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1E1611]">
                    Occasion
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        'Birthday Party',
                        'Anniversary',
                        'Friends Hangout',
                        'Family Dinner',
                      ] as const
                    ).map((occ) => (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, occasion: occ }))}
                        className={`h-10 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          form.occasion === occ
                            ? 'border-[#D9531E] bg-[#FDF3EF] text-[#BE4516]'
                            : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#6B574B] hover:border-[#1E1611]/25'
                        }`}
                      >
                        {occ}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date, Time, Guests */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1E1611]">
                      Date
                    </label>
                    <input
                      type="date"
                      min={todayISO}
                      value={form.date}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, date: e.target.value }));
                        if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
                      }}
                      className={`h-11 w-full rounded-xl border bg-[#FFFFFF] px-3 text-xs font-medium text-[#1E1611] focus:outline-none ${
                        errors.date ? 'border-[#B91C1C]' : 'border-[#DDD4C7] focus:border-[#D9531E]'
                      }`}
                    />
                    {errors.date && (
                      <p className="mt-1 text-[11px] text-[#B91C1C]">{errors.date}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1E1611]">
                      Time
                    </label>
                    <select
                      value={form.time}
                      onChange={(e) => setForm((prev) => ({ ...prev, time: e.target.value }))}
                      className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3 text-xs font-medium text-[#1E1611] focus:border-[#D9531E] focus:outline-none"
                    >
                      <option>01:00 PM</option>
                      <option>04:30 PM</option>
                      <option>06:00 PM</option>
                      <option>07:00 PM</option>
                      <option>08:30 PM</option>
                      <option>09:30 PM</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1E1611]">
                      Guests
                    </label>
                    <div className="relative flex items-center">
                      <Users className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#877367]" />
                      <select
                        value={form.guests}
                        onChange={(e) => setForm((prev) => ({ ...prev, guests: e.target.value }))}
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] pl-8 pr-3 text-xs font-medium text-[#1E1611] focus:border-[#D9531E] focus:outline-none"
                      >
                        <option value="2">2 Guests</option>
                        <option value="4">4 Guests</option>
                        <option value="6">6 Guests</option>
                        <option value="8">8 Guests</option>
                        <option value="12">12 Guests</option>
                        <option value="20+">20+ Group</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Name & Phone */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1E1611]">
                      Your Name <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={form.name}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      placeholder="e.g., Pooja Verma"
                      className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B91C1C]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1E1611]">
                      Mobile Number <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      value={form.phone}
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          phone: normalizeIndianPhone(e.target.value),
                        }));
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                      }}
                      placeholder="10-digit mobile"
                      className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3.5 font-mono-num text-sm text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B91C1C]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1E1611]">
                    Cake / Decor Note (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={form.notes}
                    onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="e.g., Need 1kg Eggless Chocolate Truffle Cake + balloon decor"
                    className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D9531E] px-5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#BE4516] active:scale-[0.98] cursor-pointer"
                >
                  Generate WhatsApp Booking Summary
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
