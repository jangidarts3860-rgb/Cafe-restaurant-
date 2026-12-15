import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_CAFE_SETTINGS,
  JHUNJHUNU_DELIVERY_ZONES,
  MENU_CATEGORIES,
  PREORDER_OPENING_SLOTS,
  SEED_IMAGE_MAP,
  SEED_IMAGES_MAP,
  SEED_MENU_ITEMS,
  SEED_ORDERS,
} from '../data/seedData';
import {
  AppLocale,
  CafeSettings,
  CartItem,
  DeliveryZoneOption,
  KitchenLoadMode,
  MenuCategory,
  MenuItem,
  Order,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  PersistedCartLine,
  SavedGuestProfile,
  ToastMessage,
} from '../types/cafe';
import { MAX_ITEM_QTY, normalizeTableQuery } from '../utils/edgeGuards';

const STORAGE_KEY = 'brew_bite_jhunjhunu_phase1_v1';
const GUEST_PROFILE_KEY = 'brew_bite_jhunjhunu_guest_v1';
const CUSTOMER_ORDERS_KEY = 'brew_bite_jhunjhunu_my_orders_v1';

interface PersistedState {
  schemaVersion: number;
  shopOpen: boolean;
  kitchenLoad: KitchenLoadMode;
  selectedZoneId: string;
  settings: CafeSettings;
  categories?: MenuCategory[];
  menuItems: MenuItem[];
  orders: Order[];
  cart?: Record<string, number>;
  cartLines?: PersistedCartLine[];
  nextOrderNumber: number;
  locale: AppLocale;
}

export interface CustomizeAddPayload {
  variantLabel?: string;
  addons?: string[];
  customNote?: string;
  priceDelta: number;
  quantity?: number;
}

interface PlaceOrderPayload {
  orderType: OrderType;
  customerName: string;
  customerPhone: string;
  deliveryArea?: string;
  deliveryAddress?: string;
  gpsMapsLink?: string;
  pickupTime?: string;
  scheduledSlot?: string;
  tableNumber?: string;
  cookingNote?: string;
  paymentMethod: PaymentMethod;
  upiPaidConfirmed?: boolean;
  upiRefCode?: string;
  upiUtr?: string;
  paymentProofUrl?: string;
  codChangeNote?: string;
}

interface CafeContextValue {
  route: '/' | '/admin';
  navigate: (path: '/' | '/admin', tableParam?: string) => void;
  locale: AppLocale;
  setLocale: (loc: AppLocale) => void;
  activeTableTag: string | null;
  clearActiveTableTag: () => void;
  shopOpen: boolean;
  setShopOpen: (open: boolean) => void;
  kitchenLoad: KitchenLoadMode;
  setKitchenLoad: (mode: KitchenLoadMode) => void;
  selectedZoneId: string;
  setSelectedZoneId: (id: string) => void;
  selectedZone: DeliveryZoneOption;
  liveEtaLabel: string;
  settings: CafeSettings;
  updateSettings: (next: Partial<CafeSettings>) => void;
  categories: MenuCategory[];
  addCategory: (name: string) => boolean;
  renameCategory: (oldName: string, newName: string) => boolean;
  deleteCategory: (name: string) => boolean;
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: string, patch: Partial<Omit<MenuItem, 'id'>>) => void;
  moveMenuItem: (id: string, direction: 'up' | 'down', visibleIds?: string[]) => void;
  toggleItemStock: (id: string) => void;
  deleteMenuItem: (id: string) => void;
  cartMap: Record<string, number>;
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartDeliveryFee: number;
  cartGrandTotal: number;
  addToCart: (itemId: string) => void;
  addCustomizedToCart: (itemId: string, payload: CustomizeAddPayload) => void;
  incrementCartLine: (lineKey: string) => void;
  decrementCartLine: (lineKey: string) => void;
  decrementCart: (itemId: string) => void;
  addComboToCart: (itemIds: string[], comboTitle: string) => boolean;
  reorderPastOrder: (order: Order) => void;
  clearCart: () => void;
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  orders: Order[];
  nextOrderNumber: number;
  customerOrderIds: string[];
  customerOrders: Order[];
  placeOrder: (payload: PlaceOrderPayload) => Order | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderPayment: (orderId: string, paymentStatus: PaymentStatus) => void;
  cancelOrderWithReason: (orderId: string, reason: string) => void;
  latestConfirmedOrder: Order | null;
  setLatestConfirmedOrder: (order: Order | null) => void;
  previewItem: MenuItem | null;
  setPreviewItem: (item: MenuItem | null) => void;
  isMobileCartOpen: boolean;
  setIsMobileCartOpen: (open: boolean) => void;
  isPartyModalOpen: boolean;
  setIsPartyModalOpen: (open: boolean) => void;
  isMyOrdersOpen: boolean;
  setIsMyOrdersOpen: (open: boolean) => void;
  guestProfile: SavedGuestProfile;
  saveGuestProfile: (profile: SavedGuestProfile) => void;
  clearGuestProfile: () => void;
  toasts: ToastMessage[];
  pushToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const CafeContext = createContext<CafeContextValue | null>(null);

const EMPTY_GUEST_PROFILE: SavedGuestProfile = {
  name: '',
  phone: '',
  address: '',
  tableNumber: '',
};

function buildLineKey(
  itemId: string,
  variantLabel?: string,
  addons?: string[],
  customNote?: string
): string {
  const cleanVariant = variantLabel?.trim() || '';
  const sortedAddons = addons ? [...addons].sort().join(',') : '';
  const cleanNote = customNote?.trim().toLowerCase() || '';
  if (!cleanVariant && !sortedAddons && !cleanNote) {
    return itemId;
  }
  return `${itemId}::${cleanVariant}::${sortedAddons}::${cleanNote}`;
}

export function formatCustomizationSummary(line: {
  variantLabel?: string;
  addons?: string[];
  customNote?: string;
}): string | undefined {
  const parts: string[] = [];
  if (line.variantLabel) parts.push(line.variantLabel);
  if (line.addons && line.addons.length > 0) parts.push(`+ ${line.addons.join(', ')}`);
  if (line.customNote) parts.push(`Msg: ${line.customNote}`);
  return parts.length > 0 ? parts.join(' · ') : undefined;
}

function hydratePersistedState(
  raw: string | null
): PersistedState & { cartLines: PersistedCartLine[]; categories: MenuCategory[] } {
  const defaults: PersistedState & { cartLines: PersistedCartLine[]; categories: MenuCategory[] } = {
    schemaVersion: 6,
    shopOpen: true,
    kitchenLoad: 'normal',
    selectedZoneId: JHUNJHUNU_DELIVERY_ZONES[0].id,
    settings: DEFAULT_CAFE_SETTINGS,
    categories: [...MENU_CATEGORIES],
    menuItems: SEED_MENU_ITEMS,
    orders: SEED_ORDERS,
    cartLines: [],
    nextOrderNumber: 104,
    locale: 'en',
  };

  if (!raw) return defaults;

  try {
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed || typeof parsed !== 'object') return defaults;

    const rawItems =
      Array.isArray(parsed.menuItems) && parsed.menuItems.length > 0
        ? parsed.menuItems
        : SEED_MENU_ITEMS;

    const isPreCleanGallerySchema = (parsed.schemaVersion ?? 1) < 6;
    const seedLookup = new Map(SEED_MENU_ITEMS.map((item) => [item.id, item]));
    const migratedItems: MenuItem[] = rawItems
      .filter((m): m is MenuItem => Boolean(m && typeof m.id === 'string' && typeof m.name === 'string'))
      .map((item) => {
        const seedMatch = seedLookup.get(item.id);
        const seedGallery = SEED_IMAGES_MAP[item.id];
        const primaryUrl = item.imageUrl || SEED_IMAGE_MAP[item.id] || undefined;
        const storedImages =
          Array.isArray(item.images) && item.images.length > 0
            ? item.images.filter((src): src is string => typeof src === 'string' && src.length > 0)
            : primaryUrl
              ? [primaryUrl]
              : [];
        const hasOnlySeedOrAmbienceImages = storedImages.every((src) =>
          src.startsWith('/src/assets/images/')
        );
        const normalizedImages =
          isPreCleanGallerySchema && seedGallery && (storedImages.length <= 1 || hasOnlySeedOrAmbienceImages)
            ? seedGallery
            : storedImages;
        return {
          ...item,
          price:
            Number.isFinite(Number(item.price)) && Number(item.price) > 0
              ? Math.round(Number(item.price))
              : seedMatch?.price ?? 99,
          imageUrl: normalizedImages[0] || primaryUrl,
          images: normalizedImages,
          description: isPreCleanGallerySchema && seedMatch ? seedMatch.description : item.description,
          prepTime: item.prepTime || seedMatch?.prepTime,
          servingSize:
            isPreCleanGallerySchema && seedMatch ? seedMatch.servingSize : item.servingSize || seedMatch?.servingSize,
          spiceLevel: item.spiceLevel || seedMatch?.spiceLevel,
          isJainAvailable:
            isPreCleanGallerySchema && seedMatch
              ? seedMatch.isJainAvailable
              : typeof item.isJainAvailable === 'boolean'
                ? item.isJainAvailable
                : seedMatch?.isJainAvailable,
          isEggless:
            typeof item.isEggless === 'boolean' ? item.isEggless : seedMatch?.isEggless,
        };
      });

    const itemMap = new Map(migratedItems.map((m) => [m.id, m]));
    let cleanLines: PersistedCartLine[] = [];

    if (Array.isArray(parsed.cartLines)) {
      cleanLines = parsed.cartLines
        .filter((l): l is PersistedCartLine => Boolean(l && typeof l.itemId === 'string'))
        .map((l) => ({
          ...l,
          quantity: Math.min(MAX_ITEM_QTY, Math.max(0, Math.floor(Number(l.quantity) || 0))),
          priceDelta: Number.isFinite(Number(l.priceDelta)) ? Math.max(0, Math.round(Number(l.priceDelta))) : 0,
        }))
        .filter((l) => {
          const dish = itemMap.get(l.itemId);
          return Boolean(dish && dish.isInStock && l.quantity > 0);
        });
    } else if (parsed.cart && typeof parsed.cart === 'object') {
      // Seamless migration from v1/v2 cart map
      for (const [id, qty] of Object.entries(parsed.cart)) {
        const dish = itemMap.get(id);
        const safeQty = Math.min(MAX_ITEM_QTY, Math.max(0, Math.floor(Number(qty) || 0)));
        if (dish && dish.isInStock && safeQty > 0) {
          cleanLines.push({
            lineKey: id,
            itemId: id,
            quantity: safeQty,
            priceDelta: 0,
          });
        }
      }
    }

    const mergedSettings: CafeSettings = {
      ...DEFAULT_CAFE_SETTINGS,
      ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
    };

    const validOrders: Order[] = Array.isArray(parsed.orders)
      ? parsed.orders
          .filter((o): o is Order => Boolean(o && typeof o.id === 'string'))
          .map((o) => {
            const inferredPaymentStatus: PaymentStatus =
              o.paymentStatus ??
              (o.status === 'Delivered'
                ? 'paid'
                : o.paymentMethod === 'upi_qr'
                  ? 'pending_verify'
                  : 'unpaid');
            return {
              ...o,
              paymentStatus: inferredPaymentStatus,
              upiRefCode: o.upiRefCode || (o.paymentMethod === 'upi_qr' ? `ORD-${o.orderNumber}` : undefined),
            };
          })
      : SEED_ORDERS;

    const validZoneId = JHUNJHUNU_DELIVERY_ZONES.some((z) => z.id === parsed.selectedZoneId)
      ? (parsed.selectedZoneId as string)
      : JHUNJHUNU_DELIVERY_ZONES[0].id;

    const finalMenuItems = migratedItems.length > 0 ? migratedItems : SEED_MENU_ITEMS;
    const baseCats: MenuCategory[] =
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
            .map((c) => (typeof c === 'string' ? c.trim() : ''))
            .filter((c) => c.length > 0)
        : [...MENU_CATEGORIES];
    const uniqueCats: MenuCategory[] = [];
    for (const c of [...baseCats, ...finalMenuItems.map((m) => m.category)]) {
      if (c && !uniqueCats.some((existing) => existing.toLowerCase() === c.toLowerCase())) {
        uniqueCats.push(c);
      }
    }

    return {
      schemaVersion: 6,
      shopOpen: typeof parsed.shopOpen === 'boolean' ? parsed.shopOpen : true,
      kitchenLoad: parsed.kitchenLoad === 'rush' ? 'rush' : 'normal',
      selectedZoneId: validZoneId,
      settings: mergedSettings,
      categories: uniqueCats.length > 0 ? uniqueCats : [...MENU_CATEGORIES],
      menuItems: finalMenuItems,
      orders: validOrders,
      cartLines: cleanLines,
      nextOrderNumber:
        typeof parsed.nextOrderNumber === 'number' && parsed.nextOrderNumber >= 104
          ? parsed.nextOrderNumber
          : 104,
      locale: 'en',
    };
  } catch {
    return defaults;
  }
}

function loadGuestProfile(): SavedGuestProfile {
  try {
    const raw = localStorage.getItem(GUEST_PROFILE_KEY);
    if (!raw) return EMPTY_GUEST_PROFILE;
    const parsed = JSON.parse(raw) as Partial<SavedGuestProfile>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      address: typeof parsed.address === 'string' ? parsed.address : '',
      tableNumber: typeof parsed.tableNumber === 'string' ? parsed.tableNumber : '',
    };
  } catch {
    return EMPTY_GUEST_PROFILE;
  }
}

function loadCustomerOrderIds(): string[] {
  try {
    const raw = localStorage.getItem(CUSTOMER_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function getInitialRoute(): '/' | '/admin' {
  if (typeof window !== 'undefined') {
    if (window.location.pathname === '/admin' || window.location.hash.startsWith('#/admin')) {
      return '/admin';
    }
  }
  return '/';
}

function getTableParamFromLocation(): string | null {
  if (typeof window === 'undefined') return null;
  const searchParams = new URLSearchParams(window.location.search);
  const direct = searchParams.get('table');
  if (direct) return normalizeTableQuery(direct);

  const hashQueryIdx = window.location.hash.indexOf('?');
  if (hashQueryIdx !== -1) {
    const hashParams = new URLSearchParams(window.location.hash.slice(hashQueryIdx + 1));
    return normalizeTableQuery(hashParams.get('table'));
  }
  return null;
}

export function CafeProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => {
    try {
      return hydratePersistedState(localStorage.getItem(STORAGE_KEY));
    } catch {
      return hydratePersistedState(null);
    }
  }, []);

  const initialTable = useMemo(() => getTableParamFromLocation(), []);

  const [route, setRoute] = useState<'/' | '/admin'>(getInitialRoute);
  const [locale, setLocale] = useState<AppLocale>(initial.locale);
  const [activeTableTag, setActiveTableTag] = useState<string | null>(initialTable);
  const [shopOpen, setShopOpenState] = useState<boolean>(initial.shopOpen);
  const [kitchenLoad, setKitchenLoadState] = useState<KitchenLoadMode>(initial.kitchenLoad);
  const [selectedZoneId, setSelectedZoneIdState] = useState<string>(initial.selectedZoneId);
  const [settings, setSettings] = useState<CafeSettings>(initial.settings);
  const [categories, setCategories] = useState<MenuCategory[]>(initial.categories);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(initial.menuItems);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [cartLines, setCartLines] = useState<PersistedCartLine[]>(initial.cartLines);
  const [nextOrderNumber, setNextOrderNumber] = useState<number>(initial.nextOrderNumber);
  const [orderType, setOrderType] = useState<OrderType>(initialTable ? 'dine_in' : 'delivery');
  const [latestConfirmedOrder, setLatestConfirmedOrder] = useState<Order | null>(null);
  const [previewItem, setPreviewItem] = useState<MenuItem | null>(null);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const [isPartyModalOpen, setIsPartyModalOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [guestProfile, setGuestProfile] = useState<SavedGuestProfile>(() => {
    const loaded = loadGuestProfile();
    if (initialTable) {
      return { ...loaded, tableNumber: initialTable };
    }
    return loaded;
  });
  const [customerOrderIds, setCustomerOrderIds] = useState<string[]>(loadCustomerOrderIds);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const selectedZone = useMemo<DeliveryZoneOption>(
    () =>
      JHUNJHUNU_DELIVERY_ZONES.find((z) => z.id === selectedZoneId) ||
      JHUNJHUNU_DELIVERY_ZONES[0],
    [selectedZoneId]
  );

  const liveEtaLabel = useMemo(() => {
    if (!selectedZone.inRange) {
      return kitchenLoad === 'rush' ? '25–30 mins pickup' : '15–20 mins pickup';
    }
    return kitchenLoad === 'rush' ? selectedZone.etaRush : selectedZone.etaNormal;
  }, [kitchenLoad, selectedZone]);

  const pushToast = useCallback((message: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist primary state safely
  useEffect(() => {
    try {
      const state: PersistedState = {
        schemaVersion: 6,
        shopOpen,
        kitchenLoad,
        selectedZoneId,
        settings,
        categories,
        menuItems,
        orders,
        cartLines,
        nextOrderNumber,
        locale,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      pushToast('Browser storage is full — changes stay active in this session.', 'warning');
    }
  }, [
    shopOpen,
    kitchenLoad,
    selectedZoneId,
    settings,
    categories,
    menuItems,
    orders,
    cartLines,
    nextOrderNumber,
    locale,
    pushToast,
  ]);

  // Multi-tab live sync between / and /admin
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        const synced = hydratePersistedState(event.newValue);
        setShopOpenState(synced.shopOpen);
        setKitchenLoadState(synced.kitchenLoad);
        setSelectedZoneIdState(synced.selectedZoneId);
        setSettings(synced.settings);
        setCategories(synced.categories);
        setMenuItems(synced.menuItems);
        setOrders(synced.orders);
        setCartLines(synced.cartLines);
        setNextOrderNumber(synced.nextOrderNumber);
        setLocale(synced.locale);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Browser navigation + `?table=4` detection
  useEffect(() => {
    const handleLocation = () => {
      setRoute(getInitialRoute());
      const tbl = getTableParamFromLocation();
      if (tbl) {
        setActiveTableTag(tbl);
        setOrderType('dine_in');
        setGuestProfile((prev) => ({ ...prev, tableNumber: tbl }));
      }
    };
    window.addEventListener('popstate', handleLocation);
    window.addEventListener('hashchange', handleLocation);
    return () => {
      window.removeEventListener('popstate', handleLocation);
      window.removeEventListener('hashchange', handleLocation);
    };
  }, []);

  // Auto-reconcile cart if any item becomes Out of Stock or Deleted
  useEffect(() => {
    setCartLines((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      const removedNames: string[] = [];
      const next: PersistedCartLine[] = [];

      for (const line of prev) {
        const item = menuItems.find((m) => m.id === line.itemId);
        if (!item) {
          changed = true;
        } else if (!item.isInStock) {
          changed = true;
          if (!removedNames.includes(item.name)) removedNames.push(item.name);
        } else if (line.quantity > 0) {
          next.push({ ...line, quantity: Math.min(MAX_ITEM_QTY, line.quantity) });
        }
      }

      if (changed && removedNames.length > 0) {
        window.setTimeout(() => {
          pushToast(
            `${removedNames[0]} is now Out of Stock and was removed from your cart.`,
            'warning'
          );
        }, 0);
      }

      return changed ? next : prev;
    });
  }, [menuItems, pushToast]);

  // Sync open Dish Preview modal with live menu updates
  useEffect(() => {
    if (!previewItem) return;
    const latest = menuItems.find((m) => m.id === previewItem.id) || null;
    if (latest !== previewItem) {
      setPreviewItem(latest);
    }
  }, [menuItems, previewItem]);

  const navigate = useCallback(
    (path: '/' | '/admin', tableParam?: string) => {
      setRoute(path);
      setPreviewItem(null);
      setIsMobileCartOpen(false);
      setIsMyOrdersOpen(false);

      const normalizedTable = normalizeTableQuery(tableParam || null);
      const url =
        path === '/' && normalizedTable
          ? `/?table=${encodeURIComponent(normalizedTable.replace(/^Table\s+/i, ''))}`
          : path;

      if (path === '/' && normalizedTable) {
        setActiveTableTag(normalizedTable);
        setOrderType('dine_in');
        setGuestProfile((prev) => ({ ...prev, tableNumber: normalizedTable }));
        pushToast(`Switched to Dine-in ordering for ${normalizedTable}!`, 'success');
      }

      try {
        window.history.pushState({}, '', url);
      } catch {
        window.location.hash = `#${url}`;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushToast]
  );

  const clearActiveTableTag = useCallback(() => {
    setActiveTableTag(null);
    try {
      if (window.location.search.includes('table=')) {
        window.history.replaceState({}, '', '/');
      }
    } catch {
      // Ignore
    }
  }, []);

  const setShopOpen = useCallback(
    (open: boolean) => {
      setShopOpenState(open);
      pushToast(
        open
          ? 'Storefront is now Open — live instant orders enabled.'
          : 'Cafe marked Closed — customers can still schedule Pre-Orders for opening.',
        open ? 'success' : 'warning'
      );
    },
    [pushToast]
  );

  const setKitchenLoad = useCallback(
    (mode: KitchenLoadMode) => {
      setKitchenLoadState(mode);
      pushToast(
        mode === 'rush'
          ? 'Peak Rush Mode ON — storefront ETAs updated to 30–40 mins.'
          : 'Kitchen Load Normal — storefront ETAs restored to 15–25 mins.',
        mode === 'rush' ? 'warning' : 'success'
      );
    },
    [pushToast]
  );

  const setSelectedZoneId = useCallback((id: string) => {
    if (JHUNJHUNU_DELIVERY_ZONES.some((z) => z.id === id)) {
      setSelectedZoneIdState(id);
    }
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<CafeSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      pushToast('Cafe store settings saved & live on storefront.', 'success');
    },
    [pushToast]
  );

  const addCustomizedToCart = useCallback(
    (itemId: string, payload: CustomizeAddPayload) => {
      const target = menuItems.find((m) => m.id === itemId);
      if (!target || !target.isInStock) {
        pushToast('This dish is currently out of stock.', 'warning');
        return;
      }

      const addQty = Math.max(1, payload.quantity ?? 1);
      const lineKey = buildLineKey(
        itemId,
        payload.variantLabel,
        payload.addons,
        payload.customNote
      );

      setCartLines((prev) => {
        const existingIdx = prev.findIndex((l) => l.lineKey === lineKey);
        const existingQty = existingIdx >= 0 ? prev[existingIdx].quantity : 0;
        if (existingQty >= MAX_ITEM_QTY) {
          pushToast(
            `Maximum ${MAX_ITEM_QTY} per dish for direct online orders. Call us for bulk catering!`,
            'warning'
          );
          return prev;
        }
        const nextQty = Math.min(MAX_ITEM_QTY, existingQty + addQty);
        if (existingIdx >= 0) {
          const copy = [...prev];
          copy[existingIdx] = { ...copy[existingIdx], quantity: nextQty };
          return copy;
        }
        return [
          ...prev,
          {
            lineKey,
            itemId,
            quantity: nextQty,
            variantLabel: payload.variantLabel,
            addons: payload.addons && payload.addons.length > 0 ? payload.addons : undefined,
            customNote: payload.customNote?.trim() || undefined,
            priceDelta: Math.max(0, Math.round(payload.priceDelta)),
          },
        ];
      });
    },
    [menuItems, pushToast]
  );

  const addToCart = useCallback(
    (itemId: string) => {
      addCustomizedToCart(itemId, { priceDelta: 0, quantity: 1 });
    },
    [addCustomizedToCart]
  );

  const incrementCartLine = useCallback(
    (lineKey: string) => {
      setCartLines((prev) =>
        prev.map((line) => {
          if (line.lineKey !== lineKey) return line;
          if (line.quantity >= MAX_ITEM_QTY) {
            pushToast(`Maximum ${MAX_ITEM_QTY} per item reached.`, 'warning');
            return line;
          }
          return { ...line, quantity: line.quantity + 1 };
        })
      );
    },
    [pushToast]
  );

  const decrementCartLine = useCallback((lineKey: string) => {
    setCartLines((prev) =>
      prev
        .map((line) =>
          line.lineKey === lineKey ? { ...line, quantity: line.quantity - 1 } : line
        )
        .filter((line) => line.quantity > 0)
    );
  }, []);

  const decrementCart = useCallback((itemId: string) => {
    setCartLines((prev) => {
      // Decrement the last matching cart line for this dish
      let targetIdx = -1;
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].itemId === itemId) {
          targetIdx = i;
          break;
        }
      }
      if (targetIdx === -1) return prev;
      const copy = [...prev];
      if (copy[targetIdx].quantity <= 1) {
        copy.splice(targetIdx, 1);
      } else {
        copy[targetIdx] = { ...copy[targetIdx], quantity: copy[targetIdx].quantity - 1 };
      }
      return copy;
    });
  }, []);

  const addComboToCart = useCallback(
    (itemIds: string[], comboTitle: string): boolean => {
      const targets = itemIds
        .map((id) => menuItems.find((m) => m.id === id))
        .filter((m): m is MenuItem => Boolean(m));

      const unavailable = targets.find((m) => !m.isInStock);
      if (targets.length !== itemIds.length || unavailable) {
        pushToast(
          unavailable
            ? `Cannot add pairing — "${unavailable.name}" is currently Out of Stock.`
            : 'Some items in this pairing are no longer available.',
          'warning'
        );
        return false;
      }

      for (const dish of targets) {
        addToCart(dish.id);
      }
      pushToast(
        shopOpen
          ? `Added "${comboTitle}" to your cart!`
          : `Added "${comboTitle}" for Pre-Order! Choose an opening slot in cart.`,
        'success'
      );
      return true;
    },
    [addToCart, menuItems, pushToast, shopOpen]
  );

  // One-Tap Reorder Past Order (works for live orders and closed-hours pre-orders)
  const reorderPastOrder = useCallback(
    (order: Order) => {
      let addedCount = 0;
      let skippedCount = 0;
      for (const snap of order.items) {
        const dish = menuItems.find((m) => m.id === snap.productId && m.isInStock);
        if (dish) {
          const delta = Math.max(0, snap.price - dish.price);
          addCustomizedToCart(dish.id, {
            variantLabel: snap.customizationSummary,
            priceDelta: delta,
            quantity: snap.qty,
          });
          addedCount += snap.qty;
        } else {
          skippedCount += 1;
        }
      }

      if (addedCount > 0) {
        pushToast(
          skippedCount > 0
            ? `Reordered ${addedCount} available items (${skippedCount} currently out of stock).`
            : `Reordered #ORD-${order.orderNumber} into your cart!`,
          'success'
        );
      } else {
        pushToast('Items from that order are currently unavailable.', 'warning');
      }
    },
    [addCustomizedToCart, menuItems, pushToast]
  );

  const clearCart = useCallback(() => {
    setCartLines([]);
    pushToast('Cart cleared.', 'info');
  }, [pushToast]);

  const addCategory = useCallback(
    (rawName: string): boolean => {
      const clean = rawName.trim().replace(/\s+/g, ' ');
      if (clean.length < 2 || clean.length > 32) {
        pushToast('Category name must be between 2 and 32 characters.', 'warning');
        return false;
      }
      if (
        clean.toLowerCase() === 'all' ||
        clean.toLowerCase() === 'bestsellers' ||
        categories.some((c) => c.toLowerCase() === clean.toLowerCase())
      ) {
        pushToast(`"${clean}" already exists as a category or tab.`, 'warning');
        return false;
      }
      setCategories((prev) => [...prev, clean]);
      pushToast(`Added category "${clean}" to live menu.`, 'success');
      return true;
    },
    [categories, pushToast]
  );

  const renameCategory = useCallback(
    (oldName: string, rawNewName: string): boolean => {
      const clean = rawNewName.trim().replace(/\s+/g, ' ');
      if (clean.length < 2 || clean.length > 32) {
        pushToast('Category name must be between 2 and 32 characters.', 'warning');
        return false;
      }
      if (clean.toLowerCase() === oldName.toLowerCase() && clean === oldName) {
        return true;
      }
      if (
        clean.toLowerCase() === 'all' ||
        clean.toLowerCase() === 'bestsellers' ||
        categories.some(
          (c) => c.toLowerCase() === clean.toLowerCase() && c.toLowerCase() !== oldName.toLowerCase()
        )
      ) {
        pushToast(`Category "${clean}" already exists.`, 'warning');
        return false;
      }
      setCategories((prev) => prev.map((c) => (c === oldName ? clean : c)));
      setMenuItems((prev) =>
        prev.map((item) => (item.category === oldName ? { ...item, category: clean } : item))
      );
      pushToast(`Renamed "${oldName}" to "${clean}".`, 'success');
      return true;
    },
    [categories, pushToast]
  );

  const deleteCategory = useCallback(
    (name: string): boolean => {
      if (categories.length <= 1) {
        pushToast('Keep at least one category in your menu.', 'warning');
        return false;
      }
      const dishCount = menuItems.filter((m) => m.category === name).length;
      if (dishCount > 0) {
        pushToast(
          `Move or delete the ${dishCount} ${dishCount === 1 ? 'dish' : 'dishes'} in "${name}" before removing it.`,
          'warning'
        );
        return false;
      }
      setCategories((prev) => prev.filter((c) => c !== name));
      pushToast(`Removed empty category "${name}".`, 'info');
      return true;
    },
    [categories.length, menuItems, pushToast]
  );

  const addMenuItem = useCallback(
    (newItem: Omit<MenuItem, 'id'>) => {
      const normalizedImages =
        newItem.images && newItem.images.length > 0
          ? newItem.images
          : newItem.imageUrl
            ? [newItem.imageUrl]
            : [];
      const created: MenuItem = {
        ...newItem,
        images: normalizedImages,
        imageUrl: normalizedImages[0],
        id: `item-${Date.now()}`,
      };
      setMenuItems((prev) => [created, ...prev]);
      setCategories((prev) =>
        prev.some((c) => c.toLowerCase() === created.category.toLowerCase())
          ? prev
          : [...prev, created.category]
      );
      pushToast(`Added "${created.name}" to the live menu.`, 'success');
    },
    [pushToast]
  );

  const updateMenuItem = useCallback(
    (id: string, patch: Partial<Omit<MenuItem, 'id'>>) => {
      setMenuItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextImages =
            patch.images !== undefined
              ? patch.images
              : patch.imageUrl !== undefined
                ? patch.imageUrl
                  ? [patch.imageUrl]
                  : []
                : item.images;
          return {
            ...item,
            ...patch,
            images: nextImages,
            imageUrl: nextImages && nextImages.length > 0 ? nextImages[0] : patch.imageUrl,
          };
        })
      );
      if (patch.category) {
        setCategories((prev) =>
          prev.some((c) => c.toLowerCase() === patch.category!.toLowerCase())
            ? prev
            : [...prev, patch.category!]
        );
      }
      pushToast('Dish updated live on the storefront.', 'success');
    },
    [pushToast]
  );

  const moveMenuItem = useCallback(
    (id: string, direction: 'up' | 'down', visibleIds?: string[]) => {
      setMenuItems((prev) => {
        const currentIdx = prev.findIndex((m) => m.id === id);
        if (currentIdx === -1) return prev;

        let swapIdx = -1;
        if (visibleIds && visibleIds.length > 1) {
          const visIdx = visibleIds.indexOf(id);
          const targetVisIdx = direction === 'up' ? visIdx - 1 : visIdx + 1;
          if (visIdx === -1 || targetVisIdx < 0 || targetVisIdx >= visibleIds.length) return prev;
          swapIdx = prev.findIndex((m) => m.id === visibleIds[targetVisIdx]);
        } else {
          swapIdx = direction === 'up' ? currentIdx - 1 : currentIdx + 1;
        }

        if (swapIdx < 0 || swapIdx >= prev.length || swapIdx === currentIdx) return prev;
        const copy = [...prev];
        const temp = copy[currentIdx];
        copy[currentIdx] = copy[swapIdx];
        copy[swapIdx] = temp;
        return copy;
      });
    },
    []
  );

  const toggleItemStock = useCallback(
    (id: string) => {
      setMenuItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextInStock = !item.isInStock;
          pushToast(
            `${item.name} marked ${nextInStock ? 'In Stock' : 'Out of Stock'}.`,
            nextInStock ? 'success' : 'warning'
          );
          return { ...item, isInStock: nextInStock };
        })
      );
    },
    [pushToast]
  );

  const deleteMenuItem = useCallback(
    (id: string) => {
      const target = menuItems.find((m) => m.id === id);
      setMenuItems((prev) => prev.filter((item) => item.id !== id));
      setCartLines((prev) => prev.filter((l) => l.itemId !== id));
      if (target) {
        pushToast(`Removed "${target.name}" from menu.`, 'info');
      }
    },
    [menuItems, pushToast]
  );

  const saveGuestProfile = useCallback((profile: SavedGuestProfile) => {
    setGuestProfile(profile);
    try {
      localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore
    }
  }, []);

  const clearGuestProfile = useCallback(() => {
    setGuestProfile(EMPTY_GUEST_PROFILE);
    try {
      localStorage.removeItem(GUEST_PROFILE_KEY);
    } catch {
      // Ignore
    }
    pushToast('Saved contact details cleared.', 'info');
  }, [pushToast]);

  const cartItems = useMemo<CartItem[]>(() => {
    const list: CartItem[] = [];
    for (const line of cartLines) {
      const item = menuItems.find((m) => m.id === line.itemId);
      if (!item || !item.isInStock || line.quantity <= 0) continue;
      list.push({
        lineKey: line.lineKey,
        item,
        quantity: line.quantity,
        priceDelta: line.priceDelta,
        unitPrice: item.price + line.priceDelta,
        variantLabel: line.variantLabel,
        addons: line.addons,
        customNote: line.customNote,
      });
    }
    return list;
  }, [cartLines, menuItems]);

  const cartMap = useMemo<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const entry of cartItems) {
      map[entry.item.id] = (map[entry.item.id] || 0) + entry.quantity;
    }
    return map;
  }, [cartItems]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [cartItems]
  );

  const cartDeliveryFee = useMemo(() => {
    if (orderType !== 'delivery' || cartSubtotal <= 0) return 0;
    if (cartSubtotal >= settings.freeDeliveryThreshold) return 0;
    return Math.max(0, settings.deliveryCharge);
  }, [cartSubtotal, orderType, settings.deliveryCharge, settings.freeDeliveryThreshold]);

  const cartGrandTotal = cartSubtotal + cartDeliveryFee;

  const customerOrders = useMemo(() => {
    const idSet = new Set(customerOrderIds);
    return orders.filter((o) => idSet.has(o.id));
  }, [customerOrderIds, orders]);

  const placeOrder = useCallback(
    (payload: PlaceOrderPayload): Order | null => {
      const activeItems = cartItems.filter((entry) => entry.item.isInStock);
      if (activeItems.length === 0) {
        pushToast('Your cart has no available items.', 'warning');
        return null;
      }

      const subtotal = activeItems.reduce(
        (sum, entry) => sum + entry.unitPrice * entry.quantity,
        0
      );
      const deliveryFee =
        payload.orderType === 'delivery' && subtotal < settings.freeDeliveryThreshold
          ? Math.max(0, settings.deliveryCharge)
          : 0;
      const totalAmount = subtotal + deliveryFee;

      // Edge Case Guard: Prevent accidental slow-4G double-tap duplicate orders within 6 seconds
      const recentDuplicate = orders.find((existing) => {
        const ageMs = Date.now() - new Date(existing.createdAt).getTime();
        return (
          ageMs >= 0 &&
          ageMs < 6000 &&
          existing.customerPhone === payload.customerPhone.trim() &&
          existing.totalAmount === totalAmount &&
          existing.items.length === activeItems.length
        );
      });
      if (recentDuplicate) {
        pushToast(
          `Order #ORD-${recentDuplicate.orderNumber} was just placed — duplicate prevented.`,
          'info'
        );
        setLatestConfirmedOrder(recentDuplicate);
        return recentDuplicate;
      }

      const initialPaymentStatus: PaymentStatus =
        payload.paymentMethod === 'upi_qr' ? 'pending_verify' : 'unpaid';

      const effectiveScheduledSlot = !shopOpen
        ? payload.scheduledSlot || PREORDER_OPENING_SLOTS[0]
        : payload.scheduledSlot;

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: nextOrderNumber,
        orderType: payload.orderType,
        customerName: payload.customerName.trim(),
        customerPhone: payload.customerPhone.trim(),
        deliveryArea: payload.orderType === 'delivery' ? payload.deliveryArea : undefined,
        deliveryAddress: payload.deliveryAddress?.trim(),
        gpsMapsLink: payload.gpsMapsLink,
        pickupTime: payload.pickupTime,
        scheduledSlot: effectiveScheduledSlot,
        tableNumber: payload.tableNumber?.trim(),
        cookingNote: payload.cookingNote?.trim(),
        items: activeItems.map((entry) => ({
          productId: entry.item.id,
          name: entry.item.name,
          price: entry.unitPrice,
          qty: entry.quantity,
          isVeg: entry.item.isVeg,
          customizationSummary: formatCustomizationSummary(entry),
        })),
        subtotal,
        deliveryFee,
        totalAmount,
        paymentMethod: payload.paymentMethod,
        paymentStatus: initialPaymentStatus,
        upiPaidConfirmed: payload.upiPaidConfirmed,
        upiRefCode:
          payload.paymentMethod === 'upi_qr'
            ? payload.upiRefCode || `ORD-${nextOrderNumber}`
            : undefined,
        upiUtr: payload.upiUtr?.trim() || undefined,
        paymentProofUrl: payload.paymentProofUrl || undefined,
        codChangeNote: payload.codChangeNote || undefined,
        status: 'New',
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => [newOrder, ...prev]);
      setNextOrderNumber((prev) => prev + 1);
      setCustomerOrderIds((prev) => {
        const next = [newOrder.id, ...prev].slice(0, 15);
        try {
          localStorage.setItem(CUSTOMER_ORDERS_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });

      saveGuestProfile({
        name: payload.customerName.trim(),
        phone: payload.customerPhone.trim(),
        address: payload.deliveryAddress?.trim() || guestProfile.address,
        tableNumber: payload.tableNumber?.trim() || guestProfile.tableNumber,
      });

      setCartLines([]);
      setIsMobileCartOpen(false);
      setLatestConfirmedOrder(newOrder);
      pushToast(
        effectiveScheduledSlot
          ? `Pre-Order #ORD-${newOrder.orderNumber} scheduled (${effectiveScheduledSlot})!`
          : `Order #ORD-${newOrder.orderNumber} sent to cafe kitchen!`,
        'success'
      );
      return newOrder;
    },
    [
      cartItems,
      guestProfile.address,
      guestProfile.tableNumber,
      nextOrderNumber,
      orders,
      pushToast,
      saveGuestProfile,
      settings.deliveryCharge,
      settings.freeDeliveryThreshold,
      shopOpen,
    ]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          // Auto-flag refund_pending if a verified Paid order is cancelled
          if (status === 'Cancelled' && order.paymentStatus === 'paid') {
            return { ...order, status, paymentStatus: 'refund_pending' };
          }
          return { ...order, status };
        })
      );
      pushToast(
        `Order status updated to "${status}".`,
        status === 'Cancelled' ? 'warning' : 'success'
      );
    },
    [pushToast]
  );

  const updateOrderPayment = useCallback(
    (orderId: string, paymentStatus: PaymentStatus) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                paymentStatus,
                paymentVerifiedAt:
                  paymentStatus === 'paid' ? new Date().toISOString() : order.paymentVerifiedAt,
              }
            : order
        )
      );
      const toastMap: Record<PaymentStatus, { msg: string; tone: ToastMessage['tone'] }> = {
        paid: { msg: 'Payment marked Verified Paid.', tone: 'success' },
        pending_verify: { msg: 'Payment moved back to Pending Verification.', tone: 'info' },
        disputed: { msg: 'Order flagged: Payment Not Received.', tone: 'warning' },
        unpaid: { msg: 'Marked as Cash / Counter Due.', tone: 'info' },
        refund_pending: { msg: 'Refund marked Pending for this cancelled order.', tone: 'warning' },
        refunded: { msg: 'Refund marked Completed.', tone: 'success' },
      };
      const feedback = toastMap[paymentStatus];
      pushToast(feedback.msg, feedback.tone);
    },
    [pushToast]
  );

  const cancelOrderWithReason = useCallback(
    (orderId: string, reason: string) => {
      const cleanReason = reason.trim() || 'Cancelled by cafe';
      let needsRefund = false;
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          const nextPaymentStatus: PaymentStatus =
            order.paymentStatus === 'paid'
              ? 'refund_pending'
              : cleanReason === 'Payment Not Received'
                ? 'disputed'
                : order.paymentStatus;
          if (nextPaymentStatus === 'refund_pending') needsRefund = true;
          return {
            ...order,
            status: 'Cancelled',
            cancelReason: cleanReason,
            paymentStatus: nextPaymentStatus,
          };
        })
      );
      pushToast(
        needsRefund
          ? `Order cancelled (${cleanReason}) — Refund Pending tracked.`
          : `Order cancelled (${cleanReason}).`,
        'warning'
      );
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    setShopOpenState(true);
    setKitchenLoadState('normal');
    setSelectedZoneIdState(JHUNJHUNU_DELIVERY_ZONES[0].id);
    setSettings(DEFAULT_CAFE_SETTINGS);
    setCategories([...MENU_CATEGORIES]);
    setMenuItems(SEED_MENU_ITEMS);
    setOrders(SEED_ORDERS);
    setCartLines([]);
    setNextOrderNumber(104);
    setCustomerOrderIds([]);
    try {
      localStorage.removeItem(CUSTOMER_ORDERS_KEY);
    } catch {
      // Ignore
    }
    pushToast('Demo menu, categories, settings & orders reset to defaults.', 'info');
  }, [pushToast]);

  const value: CafeContextValue = {
    route,
    navigate,
    locale,
    setLocale,
    activeTableTag,
    clearActiveTableTag,
    shopOpen,
    setShopOpen,
    kitchenLoad,
    setKitchenLoad,
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    liveEtaLabel,
    settings,
    updateSettings,
    categories,
    addCategory,
    renameCategory,
    deleteCategory,
    menuItems,
    addMenuItem,
    updateMenuItem,
    moveMenuItem,
    toggleItemStock,
    deleteMenuItem,
    cartMap,
    cartItems,
    cartCount,
    cartSubtotal,
    cartDeliveryFee,
    cartGrandTotal,
    addToCart,
    addCustomizedToCart,
    incrementCartLine,
    decrementCartLine,
    decrementCart,
    addComboToCart,
    reorderPastOrder,
    clearCart,
    orderType,
    setOrderType,
    orders,
    nextOrderNumber,
    customerOrderIds,
    customerOrders,
    placeOrder,
    updateOrderStatus,
    updateOrderPayment,
    cancelOrderWithReason,
    latestConfirmedOrder,
    setLatestConfirmedOrder,
    previewItem,
    setPreviewItem,
    isMobileCartOpen,
    setIsMobileCartOpen,
    isPartyModalOpen,
    setIsPartyModalOpen,
    isMyOrdersOpen,
    setIsMyOrdersOpen,
    guestProfile,
    saveGuestProfile,
    clearGuestProfile,
    toasts,
    pushToast,
    dismissToast,
    resetDemoData,
  };

  return <CafeContext.Provider value={value}>{children}</CafeContext.Provider>;
}

export function useCafe() {
  const ctx = useContext(CafeContext);
  if (!ctx) {
    throw new Error('useCafe must be used inside CafeProvider');
  }
  return ctx;
}
