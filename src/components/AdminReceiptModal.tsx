import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChefHat,
  Copy,
  Download,
  ExternalLink,
  Printer,
  ReceiptText,
  X,
} from 'lucide-react';
import { CafeSettings, Order } from '../types/cafe';
import { downloadReceiptPng, ReceiptViewMode } from '../utils/billCanvas';
import { copyTextSafely, useBodyScrollLock, useEscapeKey } from '../utils/edgeGuards';
import {
  buildCustomerBillWhatsAppMessage,
  buildCustomerBillWhatsAppUrl,
  buildKitchenKotPlainText,
  formatINR,
  getPaymentStatusLabel,
} from '../utils/whatsapp';

interface AdminReceiptModalProps {
  order: Order | null;
  settings: CafeSettings;
  isPrintZoneActive: boolean;
  onClose: () => void;
  onPrint: () => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export function AdminReceiptModal({
  order,
  settings,
  isPrintZoneActive,
  onClose,
  onPrint,
  onNotify,
}: AdminReceiptModalProps) {
  const [viewMode, setViewMode] = useState<ReceiptViewMode>('bill');
  const [copied, setCopied] = useState(false);

  useBodyScrollLock(Boolean(order));
  useEscapeKey(Boolean(order), onClose);

  useEffect(() => {
    if (order) {
      setCopied(false);
    }
  }, [order]);

  const handleCopyText = async () => {
    if (!order) return;
    const text =
      viewMode === 'kot'
        ? buildKitchenKotPlainText(order)
        : buildCustomerBillWhatsAppMessage(order, settings);
    const ok = await copyTextSafely(text);
    setCopied(true);
    onNotify(
      ok
        ? viewMode === 'kot'
          ? 'Kitchen KOT text copied — paste in kitchen phone if printer is offline.'
          : 'Customer Bill text copied to clipboard.'
        : 'Copy the receipt text shown above.',
      ok ? 'success' : 'info'
    );
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPng = () => {
    if (!order) return;
    const ok = downloadReceiptPng(order, settings, viewMode);
    onNotify(
      ok
        ? `Downloaded ${viewMode === 'kot' ? 'KOT' : 'Bill'}-ORD-${order.orderNumber}.png — ready to share!`
        : 'Could not export image in this browser.',
      ok ? 'success' : 'warning'
    );
  };

  const customerWaUrl = order ? buildCustomerBillWhatsAppUrl(order, settings) : '#';

  const modeLabel = order
    ? order.orderType === 'delivery'
      ? 'HOME DELIVERY'
      : order.orderType === 'pickup'
        ? `SELF-PICKUP (${order.pickupTime || 'Soon'})`
        : `DINE-IN (${order.tableNumber || 'Table'})`
    : '';

  return (
    <AnimatePresence>
      {order && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`KOT and Customer Bill for #ORD-${order.orderNumber}`}
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="no-print fixed inset-0 bg-[#1E1611]/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative z-10 flex max-h-[94dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-[#FAF7F2] shadow-cafe-sheet sm:rounded-3xl"
          >
            {/* Header + 2-Tab KOT / Customer Bill Switcher */}
            <div className="no-print border-b border-[#EFECE6] bg-[#FFFFFF] px-5 pt-4 pb-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF3EF] text-[#D9531E]">
                    {viewMode === 'kot' ? (
                      <ChefHat className="h-5 w-5" />
                    ) : (
                      <ReceiptText className="h-5 w-5" />
                    )}
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#1E1611]">
                      KOT &amp; Digital Bill
                    </h2>
                    <p className="font-mono-num text-xs text-[#6B574B] tabular-nums">
                      #ORD-{order.orderNumber} · Printer &amp; WhatsApp Ready
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close receipt modal"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F2ECE3] text-[#1E1611] hover:bg-[#ECE4D9] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Clean Sliding Segmented Tabs */}
              <div
                role="tablist"
                aria-label="Receipt document type"
                className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-[#F2ECE3] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'bill'}
                  onClick={() => setViewMode('bill')}
                  className={`relative flex h-10 items-center justify-center gap-1.5 rounded-[10px] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'bill' ? 'text-[#1E1611]' : 'text-[#6B574B] hover:text-[#1E1611]'
                  }`}
                >
                  {viewMode === 'bill' && (
                    <motion.span
                      layoutId="receipt-mode-pill"
                      transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                      className="absolute inset-0 rounded-[10px] bg-[#FFFFFF] shadow-xs"
                    />
                  )}
                  <ReceiptText className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">Customer Bill</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'kot'}
                  onClick={() => setViewMode('kot')}
                  className={`relative flex h-10 items-center justify-center gap-1.5 rounded-[10px] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'kot' ? 'text-[#1E1611]' : 'text-[#6B574B] hover:text-[#1E1611]'
                  }`}
                >
                  {viewMode === 'kot' && (
                    <motion.span
                      layoutId="receipt-mode-pill"
                      transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                      className="absolute inset-0 rounded-[10px] bg-[#FFFFFF] shadow-xs"
                    />
                  )}
                  <ChefHat className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">Kitchen KOT (No Price)</span>
                </button>
              </div>
            </div>

            {/* Scrollable Receipt Canvas Preview */}
            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <AnimatePresence mode="wait" initial={false}>
                {viewMode === 'kot' ? (
                  /* TAB 1: PRICE-FREE KITCHEN KOT (CHEF VIEW) */
                  <motion.div
                    key="kot-view"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className={`mx-auto max-w-[330px] rounded-xl border border-dashed border-[#CFC3B5] bg-[#FFFFFF] p-4 font-mono-num text-xs text-[#1E1611] ${
                      isPrintZoneActive ? 'print-zone' : ''
                    }`}
                  >
                  <div className="rounded-lg bg-[#1E1611] px-3 py-2.5 text-center text-[#FAF7F2]">
                    <p className="text-[10px] font-bold tracking-widest text-[#F07447] uppercase">
                      Kitchen Order Ticket (KOT)
                    </p>
                    <p className="mt-1 text-base font-bold tabular-nums">
                      #ORD-{order.orderNumber}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#FFFFFF]">{modeLabel}</p>
                    {order.scheduledSlot && (
                      <p className="mt-1 rounded bg-[#D9531E] px-2 py-0.5 text-[10px] font-bold uppercase text-[#FFFFFF]">
                        PRE-ORDER · {order.scheduledSlot}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-b border-dashed border-[#CFC3B5] pb-2 text-[11px] text-[#6B574B]">
                    <span>GUEST: {order.customerName}</span>
                    <span>
                      {new Date(order.createdAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <ul className="divide-y divide-[#EFECE6] py-2">
                    {order.items.map((it, i) => (
                      <li key={i} className="py-2">
                        <div className="flex items-start gap-2.5">
                          <span className="inline-flex h-7 min-w-[32px] shrink-0 items-center justify-center rounded-lg bg-[#1E1611] px-1.5 text-sm font-bold text-[#FFFFFF] tabular-nums">
                            {it.qty}×
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-sans text-sm font-bold leading-snug text-[#1E1611]">
                              {it.name}
                            </p>
                            <p
                              className={`mt-0.5 text-[10px] font-bold ${
                                it.isVeg ? 'text-[#15803D]' : 'text-[#B91C1C]'
                              }`}
                            >
                              {it.isVeg ? 'PURE VEG' : 'NON-VEG'}
                            </p>
                            {it.customizationSummary && (
                              <p className="mt-1 font-sans text-xs font-semibold text-[#BE4516]">
                                ↳ {it.customizationSummary}
                              </p>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {order.cookingNote && (
                    <div className="mt-2 rounded-lg border border-[#B45309]/25 bg-[#FEF3C7] p-2.5 font-sans text-xs font-bold text-[#B45309]">
                      CHEF NOTE: {order.cookingNote}
                    </div>
                  )}

                  <p className="mt-3 border-t border-dashed border-[#CFC3B5] pt-2 text-center text-[10px] text-[#877367]">
                    Chef Copy · Prices hidden for fast kitchen prep
                  </p>
                  </motion.div>
                ) : (
                  /* TAB 2: CUSTOMER BILL WITH PAYMENT STAMP */
                  <motion.div
                    key="bill-view"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className={`mx-auto max-w-[330px] rounded-xl border border-dashed border-[#CFC3B5] bg-[#FFFFFF] p-4 font-mono-num text-xs text-[#1E1611] ${
                      isPrintZoneActive ? 'print-zone' : ''
                    }`}
                  >
                  <div className="border-b border-dashed border-[#CFC3B5] pb-3 text-center">
                    <p className="text-sm font-bold uppercase tracking-wide">{settings.name}</p>
                    <p className="mt-0.5 text-[10px] leading-snug text-[#6B574B]">
                      {settings.address}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#6B574B]">
                      Ph: +91 {settings.callNumber} · FSSAI: {settings.fssai}
                    </p>
                  </div>

                  <div className="space-y-1 border-b border-dashed border-[#CFC3B5] py-2.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-[#6B574B]">BILL NO</span>
                      <span className="font-bold">#ORD-{order.orderNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B574B]">DATE</span>
                      <span>{new Date(order.createdAt).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B574B]">MODE</span>
                      <span className="font-bold">{modeLabel}</span>
                    </div>
                    {order.scheduledSlot && (
                      <div className="flex justify-between">
                        <span className="text-[#6B574B]">SLOT</span>
                        <span className="font-bold text-[#B45309]">{order.scheduledSlot}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[#6B574B]">GUEST</span>
                      <span className="text-right font-semibold">{order.customerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B574B]">PHONE</span>
                      <span>+91 {order.customerPhone}</span>
                    </div>
                    {order.deliveryAddress && (
                      <p className="pt-1 text-[10px] leading-snug text-[#6B574B]">
                        ADDR: {order.deliveryArea ? `${order.deliveryArea} — ` : ''}
                        {order.deliveryAddress}
                      </p>
                    )}
                  </div>

                  <div className="border-b border-dashed border-[#CFC3B5] py-2.5">
                    <div className="mb-1.5 flex justify-between text-[10px] font-bold uppercase text-[#6B574B]">
                      <span>QTY / ITEM</span>
                      <span>AMT</span>
                    </div>
                    <ul className="space-y-1.5 text-[11px]">
                      {order.items.map((it, i) => (
                        <li key={i}>
                          <div className="flex justify-between gap-2">
                            <span className="font-semibold">
                              {it.qty}× {it.name}
                            </span>
                            <span className="shrink-0 tabular-nums">
                              {formatINR(it.price * it.qty)}
                            </span>
                          </div>
                          {it.customizationSummary && (
                            <p className="pl-3 text-[10px] text-[#6B574B]">
                              ↳ {it.customizationSummary}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1 py-2.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-[#6B574B]">Subtotal</span>
                      <span className="tabular-nums">{formatINR(order.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B574B]">Delivery</span>
                      <span className="tabular-nums">
                        {order.deliveryFee > 0 ? formatINR(order.deliveryFee) : 'FREE'}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-dashed border-[#CFC3B5] pt-1.5 text-sm font-bold">
                      <span>GRAND TOTAL</span>
                      <span className="tabular-nums">{formatINR(order.totalAmount)}</span>
                    </div>

                    {/* Clear Payment Stamp */}
                    <div
                      className={`mt-2 rounded-lg px-2.5 py-2 text-center text-[11px] font-bold ${
                        order.paymentStatus === 'paid'
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : order.paymentStatus === 'refund_pending' ||
                              order.paymentStatus === 'refunded' ||
                              order.paymentStatus === 'disputed'
                            ? 'bg-[#FEE2E2] text-[#B91C1C]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                      }`}
                    >
                      {getPaymentStatusLabel(order.paymentStatus, order.paymentMethod).toUpperCase()}
                      {order.upiUtr && (
                        <span className="mt-0.5 block text-[10px] font-semibold">
                          UTR: {order.upiUtr}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="border-t border-dashed border-[#CFC3B5] pt-2.5 text-center text-[10px] text-[#6B574B]">
                    Thank you for ordering direct from {settings.shortName}!
                  </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Action Footer: Thermal Print + PNG Save + Customer WhatsApp Share + Copy Text */}
            <div className="no-print space-y-2 border-t border-[#EFECE6] bg-[#FFFFFF] p-4">
              {viewMode === 'bill' ? (
                <>
                  <a
                    href={customerWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 text-xs font-semibold text-[#FFFFFF] transition-opacity hover:opacity-92 whitespace-nowrap"
                  >
                    <span>WhatsApp Bill to {order.customerName.split(' ')[0]}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadPng}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#1E1611] px-3 text-xs font-semibold text-[#FAF7F2] hover:bg-[#2C1E16] whitespace-nowrap cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5 text-[#F07447]" />
                      Save PNG
                    </button>
                    <button
                      type="button"
                      onClick={onPrint}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#D9531E] px-3 text-xs font-semibold text-[#FFFFFF] hover:bg-[#BE4516] whitespace-nowrap cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyText}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1E1611] hover:bg-[#F2ECE3] whitespace-nowrap cursor-pointer"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-[#15803D]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={onPrint}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#D9531E] px-3 text-xs font-semibold text-[#FFFFFF] hover:bg-[#BE4516] whitespace-nowrap cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print KOT
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#1E1611] px-3 text-xs font-semibold text-[#FAF7F2] hover:bg-[#2C1E16] whitespace-nowrap cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-[#F07447]" />
                    KOT PNG
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1E1611] hover:bg-[#F2ECE3] whitespace-nowrap cursor-pointer"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
