import { useEffect, useState } from 'react';
import { AppLocale } from '../types/cafe';

export const MAX_ITEM_QTY = 20;
export const MAX_COOKING_NOTE_LENGTH = 120;
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

export function normalizeIndianPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(2);
  }
  if (digits.length > 10 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function isValidIndianPhone(raw: string): boolean {
  const digits = normalizeIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(digits);
}

export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export interface CompressedImageResult {
  dataUrl: string;
  originalKB: number;
  compressedKB: number;
  format: 'WebP' | 'JPEG';
}

export function compressImageToWebP(file: File): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file (JPG, PNG, or WebP).'));
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      reject(new Error('Image is larger than 8 MB. Please pick a smaller photo.'));
      return;
    }

    const originalKB = Math.max(1, Math.round(file.size / 1024));
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file could not be decoded as an image.'));
      img.onload = () => {
        const MAX_DIM = 800;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width >= height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            dataUrl: typeof reader.result === 'string' ? reader.result : '',
            originalKB,
            compressedKB: originalKB,
            format: 'JPEG',
          });
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        let dataUrl = canvas.toDataURL('image/webp', 0.8);
        let format: 'WebP' | 'JPEG' = 'WebP';
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          format = 'JPEG';
        }

        const approxBytes = Math.round(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4);
        const compressedKB = Math.max(1, Math.round(approxBytes / 1024));
        resolve({ dataUrl, originalKB, compressedKB, format });
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  });
}

export function getTodayISODate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeTableQuery(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().slice(0, 20);
  if (!trimmed) return null;
  if (/^\d+$/.test(trimmed)) return `Table ${trimmed}`;
  return trimmed;
}

/**
 * Deterministic visual QR matrix generator from any string (for UPI & Table QR preview cards).
 */
export function buildDeterministicQrMatrix(seedText: string): string[] {
  const size = 21;
  const grid: number[][] = Array.from({ length: size }, () => Array(size).fill(0));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = border || inner ? 1 : 0;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0 ? 1 : 0;
        continue;
      }

      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash >>> 0) % 100 < 52 ? 1 : 0;
    }
  }

  return grid.map((row) => row.join(''));
}

let activeScrollLocks = 0;

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    activeScrollLocks += 1;
    const prevOverflow = document.body.style.overflow;
    if (activeScrollLocks === 1) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      activeScrollLocks = Math.max(0, activeScrollLocks - 1);
      if (activeScrollLocks === 0) {
        document.body.style.overflow = prevOverflow || '';
      }
    };
  }, [locked]);
}

export function useEscapeKey(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onEscape();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [active, onEscape]);
}

export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return online;
}

export const QUICK_INSTRUCTION_CHIPS: Record<AppLocale, string[]> = {
  en: ['Less Ice', 'Extra Spicy', 'No Onion', 'Include Cutlery', 'Less Sugar'],
  hi: ['कम बर्फ', 'ज़्यादा स्पाइसी', 'बिना प्याज़', 'चम्मच-काँटा भेजें', 'कम चीनी'],
};

export const UI_COPY: Record<
  AppLocale,
  {
    openNow: string;
    closed: string;
    preOrderNow: string;
    call: string;
    myOrders: string;
    orderFood: string;
    bookTable: string;
    heroSubPrefix: string;
    heroFreeDel: string;
    pureVegOnly: string;
    jainFriendly: string;
    under120: string;
    searchPlaceholder: string;
    yourOrder: string;
    placeOrder: string;
    schedulePreOrder: string;
    add: string;
    outOfStock: string;
    housePairingsTitle: string;
    menuJump: string;
    shareCafe: string;
    guestDetailsTitle: string;
    orderTypeLabel: string;
    paymentMethodLabel: string;
    itemTotal: string;
    appFees: string;
    deliveryChargeLabel: string;
    grandTotal: string;
    viewCart: string;
    offlineNotice: string;
  }
> = {
  en: {
    openNow: 'Open Now',
    closed: 'Closed · Pre-Order Open',
    preOrderNow: 'Pre-Order',
    call: 'Call',
    myOrders: 'My Orders',
    orderFood: 'Explore Menu',
    bookTable: 'Reserve Table',
    heroSubPrefix: 'Counter-fresh menu prices · Direct from our kitchen',
    heroFreeDel: 'Free local delivery above',
    pureVegOnly: 'Pure Veg',
    jainFriendly: 'Jain Friendly',
    under120: 'Under ₹120',
    searchPlaceholder: 'Search cold coffee, burger, pizza, maggi...',
    yourOrder: 'Your Order',
    placeOrder: 'Place Order',
    schedulePreOrder: 'Schedule Pre-Order',
    add: 'ADD',
    outOfStock: 'Out of Stock',
    housePairingsTitle: 'House Pairings',
    menuJump: 'Menu',
    shareCafe: 'Share Cafe',
    guestDetailsTitle: 'Guest Details (No Login Needed)',
    orderTypeLabel: 'Order Type',
    paymentMethodLabel: 'Payment Method',
    itemTotal: 'Item Total',
    appFees: 'Platform & Packaging Fees',
    deliveryChargeLabel: 'Local Delivery Charge',
    grandTotal: 'Grand Total',
    viewCart: 'View Cart',
    offlineNotice: 'You are offline — your cart is saved safely. Reconnect to place your order.',
  },
  hi: {
    openNow: 'अभी खुला है',
    closed: 'बंद · प्री-ऑर्डर चालू',
    preOrderNow: 'प्री-ऑर्डर',
    call: 'कॉल',
    myOrders: 'मेरे ऑर्डर',
    orderFood: 'मेनू देखें',
    bookTable: 'टेबल बुक करें',
    heroSubPrefix: 'कैफे काउंटर के असली दाम · सीधे हमारी किचन से',
    heroFreeDel: 'मुफ़्त लोकल डिलीवरी शुरू',
    pureVegOnly: 'शुद्ध शाकाहारी',
    jainFriendly: 'जैन विकल्प',
    under120: '₹120 से कम',
    searchPlaceholder: 'कोल्ड कॉफी, बर्गर, पिज़्ज़ा, मैगी खोजें...',
    yourOrder: 'आपका ऑर्डर',
    placeOrder: 'ऑर्डर कन्फर्म करें',
    schedulePreOrder: 'प्री-ऑर्डर शेड्यूल करें',
    add: 'जोड़ें',
    outOfStock: 'स्टॉक खत्म',
    housePairingsTitle: 'कैफे के खास कॉम्बो',
    menuJump: 'मेनू',
    shareCafe: 'शेयर करें',
    guestDetailsTitle: 'आपकी जानकारी (लॉगिन ज़रूरी नहीं)',
    orderTypeLabel: 'ऑर्डर का तरीका',
    paymentMethodLabel: 'पेमेंट का तरीका',
    itemTotal: 'आइटम टोटल',
    appFees: 'ऐप और पैकेजिंग चार्ज',
    deliveryChargeLabel: 'लोकल डिलीवरी चार्ज',
    grandTotal: 'कुल बिल',
    viewCart: 'कार्ट देखें',
    offlineNotice: 'इंटरनेट बंद है — आपका कार्ट सुरक्षित है। ऑर्डर भेजने के लिए कनेक्ट करें।',
  },
};
