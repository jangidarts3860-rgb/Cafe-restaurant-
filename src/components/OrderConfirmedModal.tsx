import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Download,
  MapPin,
  Navigation,
  Phone,
  ReceiptText,
  X,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext';
import { downloadReceiptPng } from '../utils/billCanvas';
import { copyTextSafely, useBodyScrollLock, useEscapeKey } from '../utils/edgeGuards';
import {
  buildCustomerBillWhatsAppMessage,
  formatINR,
  getPaymentStatusLabel,
} from '../utils/whatsapp';

export function OrderConfirmedModal() {
  const {
    latestConfirmedOrder,
    setLatestConfirmedOrder,
    setIsMyOrdersOpen,
    liveEtaLabel,
    settings,
    pushToast,
  } = useCafe();
  const [copied, setCopied] = useState(false);

  const isOpen = Boolean(latestConfirmedOrder);
  useBodyScrollLock(isOpen);
  useEscapeKey(isOpen, () => setLatestConfirmedOrder(null));

  const billText = latestConfirmedOrder
    ? buildCustomerBillWhatsAppMessage(latestConfirmedOrder, settings)
    : '';

  const handleCopy = async () => {
    const ok = await copyTextSafely(billText);
    setCopied(true);
    pushToast(
      ok ? 'Order receipt copied to clipboard.' : 'Copy the receipt summary above.',
      ok ? 'success' : 'info'
    );
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleDownloadBill = () => {
    if (!latestConfirmedOrder) return;
    const ok = downloadReceiptPng(latestConfirmedOrder, settings, 'bill');
    pushToast(
      ok
        ? `Saved Bill-ORD-${latestConfirmedOrder.orderNumber}.png to your device!`
        : 'Could not generate PNG on this browser.',
      ok ? 'success' : 'warning'
    );
  };

  return (
    <AnimatePresence>
      {latestConfirmedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Order Confirmed #ORD-${latestConfirmedOrder.orderNumber}`}
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setLatestConfirmedOrder(null)}
            className="fixed inset-0 bg-[#1E1611]/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] bg-[#FAF7F2] shadow-cafe-sheet sm:rounded-[26px]"
          >
            {/* Dark Espresso Celebratory Header (shrink-0 prevents clipping) */}
            <div className="shrink-0 bg-[#1E1611] px-5 pb-4 pt-3 text-[#FAF7F2]">
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#FAF7F2]/25 sm:hidden"
              />
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <motion.span
                    initial={{ scale: 0.5, rotate: -12 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#143322] text-[#4ADE80]"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                  </motion.span>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl font-bold leading-tight text-[#FFFFFF]">
                      {latestConfirmedOrder.scheduledSlot
                        ? 'Pre-Order Scheduled'
                        : 'Order Sent to Kitchen'}
                    </h2>
                    <p className="mt-0.5 font-mono-num text-xs font-semibold text-[#CFC3B5] tabular-nums">
                      #ORD-{latestConfirmedOrder.orderNumber} ·{' '}
                      <span className="text-[#4ADE80]">
                        {formatINR(latestConfirmedOrder.totalAmount)}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setLatestConfirmedOrder(null)}
                  aria-label="Close confirmation"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF]/10 text-[#FAF7F2] transition-colors hover:bg-[#FFFFFF]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07447] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {/* Live Status Card */}
              <div className="flex flex-col gap-3 rounded-2xl border border-[#F4C1AE] bg-[#FDF3EF] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#BE4516]">
                    <Clock3 className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {latestConfirmedOrder.scheduledSlot
                        ? `Scheduled for ${latestConfirmedOrder.scheduledSlot}`
                        : `Estimated Ready · ${liveEtaLabel}`}
                    </span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B574B]">
                    {latestConfirmedOrder.scheduledSlot
                      ? 'Queued for kitchen opening prep.'
                      : 'Preparing fresh at our kitchen. Follow live updates anytime.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setLatestConfirmedOrder(null);
                    setIsMyOrdersOpen(true);
                  }}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#D9531E] px-4 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#BE4516] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Track Order
                </button>
              </div>

              {/* Clean Cafe Digital Receipt Card */}
              <div className="rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2 border-b border-[#EFECE6] pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1611]">
                    <ReceiptText className="h-4 w-4 text-[#D9531E]" />
                    Order Summary
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      latestConfirmedOrder.paymentMethod === 'upi_qr'
                        ? 'text-[#B45309]'
                        : 'text-[#1D4ED8]'
                    }`}
                  >
                    {getPaymentStatusLabel(
                      latestConfirmedOrder.paymentStatus,
                      latestConfirmedOrder.paymentMethod
                    )}
                  </span>
                </div>

                <ul className="mt-3 space-y-2.5 text-xs text-[#1E1611]">
                  {latestConfirmedOrder.items.map((item, idx) => (
                    <li key={idx} className="flex items-start justify-between gap-3">
                      <span className="min-w-0 leading-snug">
                        <strong className="font-mono-num">{item.qty}×</strong> {item.name}
                        {item.customizationSummary && (
                          <span className="mt-0.5 block pl-4 text-[11px] text-[#6B574B]">
                            {item.customizationSummary}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 font-mono-num font-semibold tabular-nums">
                        {formatINR(item.price * item.qty)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3.5 space-y-1.5 border-t border-dashed border-[#DDD4C7] pt-3 text-xs">
                  <div className="flex justify-between text-[#6B574B]">
                    <span>
                      {latestConfirmedOrder.orderType === 'delivery'
                        ? 'Delivery'
                        : latestConfirmedOrder.orderType === 'pickup'
                          ? 'Self-Pickup'
                          : 'Dine-in'}
                    </span>
                    <span
                      className={`font-mono-num font-semibold tabular-nums ${
                        latestConfirmedOrder.deliveryFee > 0 ? 'text-[#1E1611]' : 'text-[#15803D]'
                      }`}
                    >
                      {latestConfirmedOrder.deliveryFee > 0
                        ? formatINR(latestConfirmedOrder.deliveryFee)
                        : 'FREE'}
                    </span>
                  </div>

                  <div className="flex justify-between pt-0.5 text-sm font-bold text-[#1E1611]">
                    <span>Total</span>
                    <span className="font-mono-num tabular-nums">
                      {formatINR(latestConfirmedOrder.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Delivery / Payment Context Metadata */}
                {(latestConfirmedOrder.deliveryArea ||
                  latestConfirmedOrder.tableNumber ||
                  latestConfirmedOrder.codChangeNote ||
                  latestConfirmedOrder.upiRefCode ||
                  latestConfirmedOrder.upiUtr) && (
                  <div className="mt-3.5 space-y-1.5 border-t border-[#EFECE6] pt-3 text-xs text-[#6B574B]">
                    {latestConfirmedOrder.deliveryArea && (
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D9531E]" />
                        <span>
                          Area:{' '}
                          <strong className="font-semibold text-[#1E1611]">
                            {latestConfirmedOrder.deliveryArea}
                          </strong>
                        </span>
                      </p>
                    )}
                    {latestConfirmedOrder.tableNumber && (
                      <p>
                        Table:{' '}
                        <strong className="font-semibold text-[#1E1611]">
                          {latestConfirmedOrder.tableNumber}
                        </strong>
                      </p>
                    )}
                    {latestConfirmedOrder.codChangeNote && (
                      <p>
                        Payment Note:{' '}
                        <strong className="font-semibold text-[#1E1611]">
                          {latestConfirmedOrder.codChangeNote}
                        </strong>
                      </p>
                    )}
                    {(latestConfirmedOrder.upiRefCode || latestConfirmedOrder.upiUtr) && (
                      <p className="font-mono-num text-[11px]">
                        {latestConfirmedOrder.upiRefCode
                          ? `UPI Ref: ${latestConfirmedOrder.upiRefCode}`
                          : ''}
                        {latestConfirmedOrder.upiUtr
                          ? ` · UTR: ${latestConfirmedOrder.upiUtr}`
                          : ''}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Helpful Customer Support Link (Zero Admin / Demo Leak) */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] px-4 py-3 text-xs text-[#6B574B]">
                <span>Need to update your order?</span>
                <a
                  href={`tel:+91${settings.callNumber}`}
                  className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#BE4516] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call Cafe
                </a>
              </div>
            </div>

            {/* Rock-Solid Non-Squishing Sticky Footer Actions */}
            <div className="shrink-0 border-t border-[#EFECE6] bg-[#FFFFFF] px-5 py-4">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1E1611] transition-colors hover:bg-[#F2ECE3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] whitespace-nowrap cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-4 w-4 shrink-0 text-[#15803D]" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" />
                  )}
                  <span>{copied ? 'Copied!' : 'Copy Receipt'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadBill}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1E1611] px-3 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#2C1E16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-4 w-4 shrink-0 text-[#F07447]" />
                  <span>Save Bill PNG</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
