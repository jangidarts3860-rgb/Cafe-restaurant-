export type MenuCategory = string;

export type OrderType = 'delivery' | 'pickup' | 'dine_in';

export type PaymentMethod = 'cod' | 'upi_qr';

export type PaymentStatus =
  | 'unpaid'
  | 'pending_verify'
  | 'paid'
  | 'disputed'
  | 'refund_pending'
  | 'refunded';

export type OrderStatus =
  | 'New'
  | 'Preparing'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type AppLocale = 'en' | 'hi';

export type KitchenLoadMode = 'normal' | 'rush';

export interface DeliveryZoneOption {
  id: string;
  label: string;
  distanceKm: string;
  inRange: boolean;
  etaNormal: string;
  etaRush: string;
}

export interface CafeSettings {
  name: string;
  shortName: string;
  tagline: string;
  city: string;
  address: string;
  openingHours: string;
  callNumber: string;
  whatsappNumber: string;
  upiId: string;
  fssai: string;
  googleMapsUrl: string;
  instagramUrl: string;
  adminPin: string;
  deliveryCharge: number;
  freeDeliveryThreshold: number;
}

export interface DishOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface CategoryCustomizationConfig {
  variantTitle?: string;
  variants?: DishOption[];
  addonTitle: string;
  addons: DishOption[];
  allowCakeMessage?: boolean;
  noteLabel: string;
  notePlaceholder: string;
  quickNotes: string[];
  dietaryCue?: string;
  showJainTag?: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  isVeg: boolean;
  isBestseller: boolean;
  isInStock: boolean;
  imageUrl?: string;
  images?: string[];
  prepTime?: string;
  servingSize?: string;
  spiceLevel?: 'Mild' | 'Medium' | 'Spicy';
  isJainAvailable?: boolean;
  isEggless?: boolean;
  customVariantTitle?: string;
  customVariants?: DishOption[];
  customAddons?: DishOption[];
}

export interface HousePairing {
  id: string;
  title: string;
  subtitle: string;
  itemIds: [string, string];
  note: string;
}

export interface DirectOffer {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  actionLabel: string;
  actionType: 'combo' | 'category' | 'party';
  itemIds?: string[];
  targetCategory?: MenuCategory | 'Bestsellers';
  savingsLabel: string;
}

export interface PersistedCartLine {
  lineKey: string;
  itemId: string;
  quantity: number;
  variantLabel?: string;
  addons?: string[];
  customNote?: string;
  priceDelta: number;
}

export interface CartItem {
  lineKey: string;
  item: MenuItem;
  quantity: number;
  unitPrice: number;
  priceDelta: number;
  variantLabel?: string;
  addons?: string[];
  customNote?: string;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  price: number;
  qty: number;
  isVeg: boolean;
  customizationSummary?: string;
}

export interface Order {
  id: string;
  orderNumber: number;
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
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  upiPaidConfirmed?: boolean;
  upiRefCode?: string;
  upiUtr?: string;
  paymentProofUrl?: string;
  paymentVerifiedAt?: string;
  codChangeNote?: string;
  cancelReason?: string;
  status: OrderStatus;
  createdAt: string;
}

export interface SavedGuestProfile {
  name: string;
  phone: string;
  address: string;
  tableNumber: string;
}

export interface PartyInquiry {
  name: string;
  phone: string;
  occasion: 'Birthday Party' | 'Anniversary' | 'Friends Hangout' | 'Family Dinner';
  date: string;
  time: string;
  guests: string;
  notes: string;
}

export interface CafeReview {
  id: string;
  author: string;
  area: string;
  rating: number;
  quote: string;
  orderedItem: string;
}

export interface AmbiencePhoto {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}
