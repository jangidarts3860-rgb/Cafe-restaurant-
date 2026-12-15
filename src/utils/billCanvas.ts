import { CafeSettings, Order } from '../types/cafe';
import { formatINR, getPaymentStatusLabel } from './whatsapp';

export type ReceiptViewMode = 'kot' | 'bill';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/**
 * Generates a crisp retina (720px wide) PNG image of either a Price-Free Kitchen KOT
 * or a Customer Digital Bill with Payment Stamp, and triggers instant download.
 * Serves as a 100% offline fallback whenever thermal printers jam or run out of paper.
 */
export function downloadReceiptPng(
  order: Order,
  settings: CafeSettings,
  mode: ReceiptViewMode
): boolean {
  try {
    const WIDTH = 720;
    const PAD = 44;
    const INNER_W = WIDTH - PAD * 2;

    // Measure required height on a scratch canvas first
    const scratch = document.createElement('canvas');
    const sctx = scratch.getContext('2d');
    if (!sctx) return false;

    const modeLabel =
      order.orderType === 'delivery'
        ? `HOME DELIVERY${order.deliveryArea ? ` · ${order.deliveryArea.toUpperCase()}` : ''}`
        : order.orderType === 'pickup'
          ? `SELF-PICKUP (${order.pickupTime || 'Soon'})`
          : `DINE-IN · ${order.tableNumber || 'Table'}`;

    sctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    let estHeight = mode === 'kot' ? 320 : 420;

    if (order.scheduledSlot) {
      estHeight += 36;
    }

    if (order.deliveryAddress) {
      estHeight += wrapCanvasText(sctx, `Addr: ${order.deliveryAddress}`, INNER_W).length * 28 + 10;
    }

    for (const item of order.items) {
      const nameMax = mode === 'kot' ? INNER_W - 20 : INNER_W - 140;
      const titleLines = wrapCanvasText(sctx, `${item.qty}x ${item.name}`, nameMax);
      estHeight += titleLines.length * (mode === 'kot' ? 34 : 30) + 14;
      if (item.customizationSummary) {
        const subLines = wrapCanvasText(sctx, `↳ ${item.customizationSummary}`, nameMax - 24);
        estHeight += subLines.length * 24 + 6;
      }
    }

    if (order.cookingNote?.trim()) {
      estHeight += wrapCanvasText(sctx, `NOTE: ${order.cookingNote.trim()}`, INNER_W - 24).length * 28 + 54;
    }

    if (mode === 'bill') {
      estHeight += 240;
    } else {
      estHeight += 90;
    }

    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = Math.max(540, estHeight);
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Warm paper backdrop + crisp white ticket
    ctx.fillStyle = '#FAF7F2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#DDD4C7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(18, 18, WIDTH - 36, canvas.height - 36, 20);
    ctx.fill();
    ctx.stroke();

    let y = 66;

    const drawDashedDivider = () => {
      ctx.save();
      ctx.strokeStyle = '#CFC3B5';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(PAD, y);
      ctx.lineTo(WIDTH - PAD, y);
      ctx.stroke();
      ctx.restore();
      y += 28;
    };

    if (mode === 'kot') {
      // Price-free Kitchen Order Ticket Header
      ctx.fillStyle = '#1E1611';
      ctx.beginPath();
      ctx.roundRect(PAD, y - 24, INNER_W, 92, 14);
      ctx.fill();

      ctx.fillStyle = '#F07447';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('KITCHEN ORDER TICKET (KOT)', WIDTH / 2, y + 8);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 34px "JetBrains Mono", monospace';
      ctx.fillText(`#ORD-${order.orderNumber}  ·  ${modeLabel}`, WIDTH / 2, y + 48);

      y += 96;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#6B574B';
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.fillText(
        `TIME: ${new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}   |   GUEST: ${order.customerName}`,
        PAD,
        y
      );
      y += 28;
      if (order.scheduledSlot) {
        ctx.fillStyle = '#BE4516';
        ctx.font = '700 20px "JetBrains Mono", monospace';
        ctx.fillText(`PRE-ORDER: ${order.scheduledSlot}`, PAD, y);
        y += 28;
      }
      drawDashedDivider();

      // Big bold chef items (NO PRICES)
      for (const item of order.items) {
        ctx.fillStyle = item.isVeg ? '#15803D' : '#B91C1C';
        ctx.font = '700 18px "JetBrains Mono", monospace';
        const tag = item.isVeg ? '[VEG]' : '[NON-VEG]';
        ctx.fillText(tag, PAD, y);

        ctx.fillStyle = '#1E1611';
        ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
        const lines = wrapCanvasText(ctx, `${item.qty}×  ${item.name}`, INNER_W - 110);
        lines.forEach((line, idx) => {
          ctx.fillText(line, PAD + 108, y + idx * 32);
        });
        y += lines.length * 32 + 6;

        if (item.customizationSummary) {
          ctx.fillStyle = '#BE4516';
          ctx.font = '600 19px "Plus Jakarta Sans", system-ui, sans-serif';
          const subLines = wrapCanvasText(ctx, `↳ ${item.customizationSummary}`, INNER_W - 120);
          subLines.forEach((line, idx) => {
            ctx.fillText(line, PAD + 114, y + idx * 24);
          });
          y += subLines.length * 24 + 6;
        }
        y += 10;
      }

      if (order.cookingNote?.trim()) {
        drawDashedDivider();
        ctx.fillStyle = '#FEF3C7';
        const noteLines = wrapCanvasText(ctx, `CHEF NOTE: ${order.cookingNote.trim()}`, INNER_W - 32);
        const boxH = noteLines.length * 28 + 26;
        ctx.beginPath();
        ctx.roundRect(PAD, y - 16, INNER_W, boxH, 12);
        ctx.fill();

        ctx.fillStyle = '#B45309';
        ctx.font = '700 21px "Plus Jakarta Sans", system-ui, sans-serif';
        noteLines.forEach((line, idx) => {
          ctx.fillText(line, PAD + 16, y + 12 + idx * 28);
        });
        y += boxH + 14;
      }

      drawDashedDivider();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#877367';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText(`${settings.shortName} · Kitchen Backup Ticket`, WIDTH / 2, y);
    } else {
      // Customer Digital Bill Header
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1E1611';
      ctx.font = '700 30px "Fraunces", Georgia, serif';
      ctx.fillText(settings.name, WIDTH / 2, y);
      y += 30;

      ctx.fillStyle = '#6B574B';
      ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
      const addrLines = wrapCanvasText(ctx, settings.address, INNER_W - 20);
      addrLines.forEach((line) => {
        ctx.fillText(line, WIDTH / 2, y);
        y += 24;
      });
      ctx.fillText(`Ph: +91 ${settings.callNumber}  ·  FSSAI: ${settings.fssai}`, WIDTH / 2, y);
      y += 26;

      drawDashedDivider();

      // Order Meta Rows
      const drawMetaRow = (left: string, right: string, boldRight = false) => {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#6B574B';
        ctx.font = '500 19px "JetBrains Mono", monospace';
        ctx.fillText(left, PAD, y);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#1E1611';
        ctx.font = `${boldRight ? '700' : '600'} 19px "JetBrains Mono", monospace`;
        ctx.fillText(right, WIDTH - PAD, y);
        y += 28;
      };

      drawMetaRow('BILL NO.', `#ORD-${order.orderNumber}`, true);
      drawMetaRow('DATE', new Date(order.createdAt).toLocaleString('en-IN'));
      drawMetaRow('MODE', modeLabel, true);
      if (order.scheduledSlot) {
        drawMetaRow('PRE-ORDER', order.scheduledSlot, true);
      }
      drawMetaRow('GUEST', `${order.customerName} (+91 ${order.customerPhone})`);

      if (order.deliveryAddress) {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#6B574B';
        ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
        const dLines = wrapCanvasText(ctx, `Address: ${order.deliveryAddress}`, INNER_W);
        dLines.forEach((line) => {
          ctx.fillText(line, PAD, y);
          y += 24;
        });
        y += 6;
      }

      drawDashedDivider();

      // Column headers
      ctx.textAlign = 'left';
      ctx.fillStyle = '#877367';
      ctx.font = '700 17px "JetBrains Mono", monospace';
      ctx.fillText('QTY / ITEM', PAD, y);
      ctx.textAlign = 'right';
      ctx.fillText('AMOUNT', WIDTH - PAD, y);
      y += 30;

      // Itemized lines
      for (const item of order.items) {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1E1611';
        ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
        const lines = wrapCanvasText(ctx, `${item.qty}× ${item.name}`, INNER_W - 140);
        lines.forEach((line, idx) => {
          ctx.fillText(line, PAD, y + idx * 28);
        });

        ctx.textAlign = 'right';
        ctx.font = '700 21px "JetBrains Mono", monospace';
        ctx.fillText(formatINR(item.price * item.qty), WIDTH - PAD, y);

        y += lines.length * 28 + 4;

        if (item.customizationSummary) {
          ctx.textAlign = 'left';
          ctx.fillStyle = '#6B574B';
          ctx.font = '500 17px "Plus Jakarta Sans", system-ui, sans-serif';
          const subLines = wrapCanvasText(ctx, `↳ ${item.customizationSummary}`, INNER_W - 150);
          subLines.forEach((line, idx) => {
            ctx.fillText(line, PAD + 18, y + idx * 22);
          });
          y += subLines.length * 22 + 4;
        }
        y += 8;
      }

      drawDashedDivider();

      drawMetaRow('Subtotal', formatINR(order.subtotal));
      drawMetaRow('App / Packaging Fees', '₹0 (Direct)');
      drawMetaRow('Delivery Charge', order.deliveryFee > 0 ? formatINR(order.deliveryFee) : 'FREE');
      y += 6;

      // Grand Total Bar
      ctx.fillStyle = '#FAF7F2';
      ctx.beginPath();
      ctx.roundRect(PAD, y - 16, INNER_W, 56, 12);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#1E1611';
      ctx.font = '700 25px "JetBrains Mono", monospace';
      ctx.fillText('GRAND TOTAL', PAD + 16, y + 20);
      ctx.textAlign = 'right';
      ctx.fillText(formatINR(order.totalAmount), WIDTH - PAD - 16, y + 20);
      y += 64;

      // Payment Stamp Box
      const isPaid = order.paymentStatus === 'paid';
      const isRefund = order.paymentStatus === 'refund_pending' || order.paymentStatus === 'refunded';
      ctx.fillStyle = isPaid ? '#DCFCE7' : isRefund ? '#FEE2E2' : '#FEF3C7';
      ctx.beginPath();
      ctx.roundRect(PAD, y - 12, INNER_W, order.upiUtr ? 70 : 48, 12);
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = isPaid ? '#15803D' : isRefund ? '#B91C1C' : '#B45309';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText(
        `PAYMENT: ${getPaymentStatusLabel(order.paymentStatus, order.paymentMethod).toUpperCase()}`,
        WIDTH / 2,
        y + 18
      );
      if (order.upiUtr) {
        ctx.font = '600 16px "JetBrains Mono", monospace';
        ctx.fillText(`UTR / Ref: ${order.upiUtr}`, WIDTH / 2, y + 44);
        y += 22;
      }
      y += 64;

      ctx.fillStyle = '#6B574B';
      ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`Thank you for ordering direct from ${settings.shortName}!`, WIDTH / 2, y);
    }

    const link = document.createElement('a');
    link.download = `${mode === 'kot' ? 'KOT' : 'Bill'}-ORD-${order.orderNumber}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}

/**
 * Plays a pleasant two-tone counter bell chime using Web Audio API (zero external audio files).
 */
export function playCounterBellChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.18, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(880, 0, 0.25);
    playTone(1174.66, 0.16, 0.38);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 800);
  } catch {
    // Ignore autoplay restriction before user interaction
  }
}
