import { DEFAULT_CAFE_SETTINGS } from '../data/seedData';
import { CafeSettings, Order, PartyInquiry, PaymentStatus } from '../types/cafe';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
}

/**
 * Generates an amount-locked, order-tagged UPI deep link (`upi://pay?...`).
 * Embedding `am` prevents partial payments and `tn=ORD-XXX` prevents rush-hour same-amount collisions.
 */
export function buildUpiPaymentUri(params: {
  upiId: string;
  payeeName: string;
  amount: number;
  orderRef: string;
}): string {
  const safeAmount = Math.max(1, Math.round(params.amount)).toFixed(2);
  const query = new URLSearchParams({
    pa: params.upiId.trim(),
    pn: params.payeeName.trim(),
    am: safeAmount,
    cu: 'INR',
    tn: `${params.orderRef} ${params.payeeName.trim()}`.slice(0, 40),
  });
  return `upi://pay?${query.toString()}`;
}

export function getPaymentStatusLabel(status: PaymentStatus, method: Order['paymentMethod']): string {
  switch (status) {
    case 'paid':
      return method === 'upi_qr' ? 'UPI Verified Paid' : 'Cash Paid';
    case 'pending_verify':
      return 'UPI Pending Check';
    case 'disputed':
      return 'Payment Not Received';
    case 'refund_pending':
      return 'Refund Pending';
    case 'refunded':
      return 'Refunded';
    case 'unpaid':
    default:
      return method === 'upi_qr' ? 'UPI Unpaid' : 'Cash / Counter Due';
  }
}

export function buildWhatsAppOrderMessage(
  order: Order,
  settings: CafeSettings = DEFAULT_CAFE_SETTINGS
): string {
  const modeLabel = {
    delivery: 'Home Delivery',
    pickup: 'Self-Pickup (Takeaway)',
    dine_in: 'Dine-in (Table Order)',
  }[order.orderType];

  const paymentParts: string[] = [];
  if (order.paymentMethod === 'upi_qr') {
    paymentParts.push(`UPI QR (${getPaymentStatusLabel(order.paymentStatus, order.paymentMethod)})`);
    if (order.upiRefCode) paymentParts.push(`Ref: ${order.upiRefCode}`);
    if (order.upiUtr) paymentParts.push(`UTR: ${order.upiUtr}`);
  } else {
    paymentParts.push(
      order.orderType === 'delivery' ? 'Cash on Delivery (COD)' : 'Pay at Counter (Cash / UPI)'
    );
    if (order.codChangeNote) paymentParts.push(order.codChangeNote);
  }

  const itemsText = order.items
    .map((item, idx) => {
      const base = `${idx + 1}. ${item.name} x ${item.qty} = ₹${item.price * item.qty}`;
      return item.customizationSummary ? `${base}\n   ↳ ${item.customizationSummary}` : base;
    })
    .join('\n');

  const locationLines: string[] = [];
  if (order.scheduledSlot) {
    locationLines.push(`*Scheduled Pre-Order:* ${order.scheduledSlot}`);
  }
  if (order.orderType === 'delivery') {
    if (order.deliveryArea) {
      locationLines.push(`*Area:* ${order.deliveryArea}`);
    }
    if (order.deliveryAddress) {
      locationLines.push(`*Address:* ${order.deliveryAddress}`);
    }
    if (order.gpsMapsLink) {
      locationLines.push(`*Google Maps Pin:* ${order.gpsMapsLink}`);
    }
  } else if (order.orderType === 'pickup' && order.pickupTime) {
    locationLines.push(`*Pickup Time:* ${order.pickupTime}`);
  } else if (order.orderType === 'dine_in' && order.tableNumber) {
    locationLines.push(`*Table Number:* ${order.tableNumber}`);
  }

  if (order.cookingNote?.trim()) {
    locationLines.push(`*Note:* ${order.cookingNote.trim()}`);
  }

  return [
    `*ORDER #ORD-${order.orderNumber}*`,
    `${settings.name}`,
    `Mode: ${modeLabel}`,
    `-------------------------`,
    `*Customer:* ${order.customerName}`,
    `*Phone:* +91 ${order.customerPhone}`,
    ...locationLines,
    `-------------------------`,
    `*ITEMS:*`,
    itemsText,
    `-------------------------`,
    order.deliveryFee > 0
      ? `Delivery Fee: ₹${order.deliveryFee}`
      : `Delivery Fee: FREE (Direct Order)`,
    `*TOTAL BILL: ₹${order.totalAmount}*`,
    `*PAYMENT:* ${paymentParts.join(' · ')}`,
  ].join('\n');
}

export function buildWhatsAppOrderUrl(
  order: Order,
  settings: CafeSettings = DEFAULT_CAFE_SETTINGS
): string {
  const message = buildWhatsAppOrderMessage(order, settings);
  const rawDigits =
    settings.whatsappNumber.replace(/\D/g, '') || DEFAULT_CAFE_SETTINGS.whatsappNumber;
  const waDigits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;
}

/**
 * Formats a clean customer-facing digital bill for 1-tap WhatsApp sharing from Admin Panel
 * (serves as an instant backup when thermal printer is offline or customer wants a digital receipt).
 */
export function buildCustomerBillWhatsAppMessage(
  order: Order,
  settings: CafeSettings = DEFAULT_CAFE_SETTINGS
): string {
  const modeLabel =
    order.orderType === 'delivery'
      ? `Home Delivery${order.deliveryArea ? ` (${order.deliveryArea})` : ''}`
      : order.orderType === 'pickup'
        ? `Self-Pickup (${order.pickupTime || 'Soon'})`
        : `Dine-in (${order.tableNumber || 'Table'})`;

  const stamp =
    order.paymentStatus === 'paid'
      ? 'PAID (Verified)'
      : order.paymentStatus === 'refunded'
        ? 'REFUNDED'
        : order.paymentStatus === 'refund_pending'
          ? 'REFUND PENDING'
          : order.paymentStatus === 'pending_verify'
            ? 'UPI VERIFYING'
            : 'PAYMENT DUE';

  const itemsText = order.items
    .map((item, idx) => {
      const line = `${idx + 1}. ${item.qty}x ${item.name} — ₹${item.price * item.qty}`;
      return item.customizationSummary ? `${line}\n   (${item.customizationSummary})` : line;
    })
    .join('\n');

  const lines = [
    `*DIGITAL BILL · #ORD-${order.orderNumber}*`,
    `*${settings.name}*`,
    `${settings.address}`,
    `FSSAI: ${settings.fssai}`,
    `-------------------------`,
    `Guest: ${order.customerName}`,
    `Mode: ${modeLabel}`,
    order.scheduledSlot ? `Pre-Order Slot: ${order.scheduledSlot}` : null,
    `Date: ${new Date(order.createdAt).toLocaleString('en-IN')}`,
    `-------------------------`,
    itemsText,
    `-------------------------`,
    `Subtotal: ₹${order.subtotal}`,
    `Delivery: ${order.deliveryFee > 0 ? `₹${order.deliveryFee}` : 'FREE'}`,
    `*GRAND TOTAL: ₹${order.totalAmount}*`,
    `*STATUS:* ${stamp}${order.upiUtr ? ` (UTR: ${order.upiUtr})` : ''}`,
    `-------------------------`,
    `Thank you for ordering direct with us!`,
    `Call us: +91 ${settings.callNumber}`,
  ].filter(Boolean) as string[];

  return lines.join('\n');
}

export function buildCustomerBillWhatsAppUrl(
  order: Order,
  settings: CafeSettings = DEFAULT_CAFE_SETTINGS
): string {
  const digits = order.customerPhone.replace(/\D/g, '');
  const fullPhone = digits.length === 10 ? `91${digits}` : digits;
  const text = buildCustomerBillWhatsAppMessage(order, settings);
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`;
}

/**
 * Formats a price-free Kitchen Order Ticket (KOT) for chef / kitchen phone fallback.
 */
export function buildKitchenKotPlainText(order: Order): string {
  const mode =
    order.orderType === 'delivery'
      ? `HOME DELIVERY${order.deliveryArea ? ` (${order.deliveryArea})` : ''}`
      : order.orderType === 'pickup'
        ? `SELF-PICKUP (${order.pickupTime || 'Soon'})`
        : `DINE-IN — ${order.tableNumber || 'Table'}`;

  const lines = [
    `*** KITCHEN KOT #ORD-${order.orderNumber} ***`,
    `MODE: ${mode}`,
    order.scheduledSlot ? `PRE-ORDER SLOT: ${order.scheduledSlot}` : null,
    `TIME: ${new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`,
    `GUEST: ${order.customerName}`,
    `--------------------------------`,
  ].filter(Boolean) as string[];

  order.items.forEach((it) => {
    lines.push(`[ ${it.qty}x ] ${it.isVeg ? '(VEG)' : '(NON-VEG)'} ${it.name}`);
    if (it.customizationSummary) {
      lines.push(`      -> ${it.customizationSummary}`);
    }
  });

  if (order.cookingNote?.trim()) {
    lines.push(`--------------------------------`);
    lines.push(`CHEF NOTE: ${order.cookingNote.trim()}`);
  }

  lines.push(`--------------------------------`);
  return lines.join('\n');
}

export function buildPartyWhatsAppMessage(
  inquiry: PartyInquiry,
  settings: CafeSettings = DEFAULT_CAFE_SETTINGS
): string {
  return [
    `*TABLE / PARTY RESERVATION INQUIRY*`,
    `${settings.name}`,
    `-------------------------`,
    `*Occasion:* ${inquiry.occasion}`,
    `*Date:* ${inquiry.date}`,
    `*Time:* ${inquiry.time}`,
    `*Guests:* ${inquiry.guests} people`,
    `*Name:* ${inquiry.name}`,
    `*Phone:* +91 ${inquiry.phone}`,
    inquiry.notes.trim() ? `*Cake / Decor Note:* ${inquiry.notes.trim()}` : null,
    `-------------------------`,
    `Please confirm table availability for our group.`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildPartyWhatsAppUrl(
  inquiry: PartyInquiry,
  settings: CafeSettings = DEFAULT_CAFE_SETTINGS
): string {
  const message = buildPartyWhatsAppMessage(inquiry, settings);
  const rawDigits =
    settings.whatsappNumber.replace(/\D/g, '') || DEFAULT_CAFE_SETTINGS.whatsappNumber;
  const waDigits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;
}

export function formatRelativeTime(isoDate: string): string {
  const parsed = new Date(isoDate).getTime();
  if (!Number.isFinite(parsed)) return 'Recently';
  const diffMs = Date.now() - parsed;
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins === 1) return '1 min ago';
  if (mins < 60) return `${mins} mins ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs === 1) return '1 hr ago';
  return `${hrs} hrs ago`;
}
