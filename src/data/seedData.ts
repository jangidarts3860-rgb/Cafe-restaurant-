import {
  AmbiencePhoto,
  CafeReview,
  CafeSettings,
  CategoryCustomizationConfig,
  DeliveryZoneOption,
  HousePairing,
  MenuCategory,
  MenuItem,
  Order,
} from '../types/cafe';

export const DEFAULT_CAFE_SETTINGS: CafeSettings = {
  name: 'The Brew & Bite Cafe, Jhunjhunu',
  shortName: 'The Brew & Bite Cafe',
  tagline: 'Freshly Brewed & Baked in Jhunjhunu',
  city: 'Jhunjhunu',
  address: 'Shop 14, Ground Floor, Near Mandawa Mod, Station Road, Jhunjhunu, Rajasthan 333001',
  openingHours: '10:00 AM – 11:00 PM (Open All Days)',
  callNumber: '9829012345',
  whatsappNumber: '919829012345',
  upiId: 'brewandbite.jjn@upi',
  fssai: '22225019001842',
  googleMapsUrl: 'https://maps.google.com/?q=Mandawa+Mod+Jhunjhunu+Rajasthan',
  instagramUrl: 'https://instagram.com',
  adminPin: '1234',
  deliveryCharge: 25,
  freeDeliveryThreshold: 299,
};

export const CAFE_INFO = DEFAULT_CAFE_SETTINGS;

export const HERO_IMAGE_URL = '/src/assets/images/hero_editorial_cafe_1797319510240.jpg';

export interface HeroShowcaseSlide {
  id: string;
  chapter: string;
  imageUrl: string;
  imageAlt: string;
}

export const HERO_SHOWCASE_SLIDES: HeroShowcaseSlide[] = [
  {
    id: 'slide-cafe-interior',
    chapter: 'Sunlit Espresso Bar',
    imageUrl: '/src/assets/images/hero_editorial_cafe_1797319510240.jpg',
    imageAlt: 'Sunlit specialty cafe interior with pour-over coffee, cold brews, and wooden bistro seating at The Brew & Bite Cafe',
  },
  {
    id: 'slide-stone-oven',
    chapter: 'Fresh From The Oven',
    imageUrl: '/src/assets/images/margherita_cheese_pull_1797319511437.jpg',
    imageAlt: 'Hand-stretched artisan Margherita pizza lifted hot with melted mozzarella cheese pull',
  },
  {
    id: 'slide-espresso-bar',
    chapter: 'Espresso & Bakery Bar',
    imageUrl: '/src/assets/images/ambience_coffee_bar_1797268110598.jpg',
    imageAlt: 'La Marzocco espresso bar, terracotta mugs, and freshly baked pastry display at The Brew & Bite Cafe',
  },
];

export interface VisualCategoryItem {
  category: MenuCategory;
  shortLabel: string;
  imageUrl: string;
}

export const VISUAL_CATEGORY_STRIP: VisualCategoryItem[] = [
  {
    category: 'Cold Coffee',
    shortLabel: 'Coffee',
    imageUrl: '/src/assets/images/dish_cold_coffee_1797268105020.jpg',
  },
  {
    category: 'Pizza',
    shortLabel: 'Pizza',
    imageUrl: '/src/assets/images/dish_margherita_pizza_1797298642256.jpg',
  },
  {
    category: 'Burgers',
    shortLabel: 'Burgers',
    imageUrl: '/src/assets/images/dish_paneer_burger_1797268107377.jpg',
  },
  {
    category: 'Maggi & Snacks',
    shortLabel: 'Snacks',
    imageUrl: '/src/assets/images/dish_kurkure_momos_1797269344509.jpg',
  },
  {
    category: 'Birthday Cakes',
    shortLabel: 'Cakes',
    imageUrl: '/src/assets/images/dish_truffle_cake_1797269345441.jpg',
  },
];

export const JHUNJHUNU_DELIVERY_ZONES: DeliveryZoneOption[] = [
  {
    id: 'mandawa-mod',
    label: 'Mandawa Mod',
    distanceKm: '0.4 km',
    inRange: true,
    etaNormal: '15–20 mins',
    etaRush: '28–35 mins',
  },
  {
    id: 'station-road',
    label: 'Station Road',
    distanceKm: '1.2 km',
    inRange: true,
    etaNormal: '18–22 mins',
    etaRush: '30–38 mins',
  },
  {
    id: 'indira-nagar',
    label: 'Indira Nagar',
    distanceKm: '2.1 km',
    inRange: true,
    etaNormal: '20–25 mins',
    etaRush: '32–40 mins',
  },
  {
    id: 'morarka-college',
    label: 'Morarka College',
    distanceKm: '2.4 km',
    inRange: true,
    etaNormal: '20–25 mins',
    etaRush: '34–42 mins',
  },
  {
    id: 'road-1-3',
    label: 'Road No. 1–3',
    distanceKm: '2.8 km',
    inRange: true,
    etaNormal: '22–28 mins',
    etaRush: '35–42 mins',
  },
  {
    id: 'housing-board',
    label: 'Housing Board',
    distanceKm: '3.6 km',
    inRange: true,
    etaNormal: '25–30 mins',
    etaRush: '38–45 mins',
  },
  {
    id: 'outside-4km',
    label: 'Outside 4 km',
    distanceKm: '4+ km',
    inRange: false,
    etaNormal: 'Self-Pickup Only',
    etaRush: 'Self-Pickup Only',
  },
];

export const PREORDER_OPENING_SLOTS: string[] = [
  'Opening Slot · 10:30 AM',
  'Midday Slot · 12:00 PM',
  'Lunch Slot · 01:30 PM',
  'Evening Slot · 05:30 PM',
];

export const MENU_CATEGORIES: MenuCategory[] = [
  'Cold Coffee',
  'Burgers',
  'Maggi & Snacks',
  'Pizza',
  'Birthday Cakes',
];

export const CATEGORY_CUSTOMIZATIONS: Record<MenuCategory, CategoryCustomizationConfig> = {
  'Cold Coffee': {
    variantTitle: 'Choose Glass Size',
    variants: [
      { id: 'cc-reg', label: 'Regular · 350 ml', priceDelta: 0 },
      { id: 'cc-jumbo', label: 'Tall Glass · 500 ml', priceDelta: 40 },
    ],
    addonTitle: 'Barista Extras',
    addons: [
      { id: 'cc-icecream', label: 'Vanilla Bean Ice Cream Scoop', priceDelta: 30 },
      { id: 'cc-shot', label: 'Extra Espresso Shot', priceDelta: 25 },
      { id: 'cc-chocochips', label: 'Dark Choco Chips & Drizzle', priceDelta: 20 },
    ],
    noteLabel: 'Brew Preference (Optional)',
    notePlaceholder: 'e.g., Less sugar, no ice, or extra thick',
    quickNotes: ['Less Sugar', 'Less Ice', 'Extra Thick'],
    dietaryCue: 'Served Chilled · Contains Dairy',
    showJainTag: false,
  },
  Burgers: {
    addonTitle: 'Make It Loaded',
    addons: [
      { id: 'bg-cheese', label: 'Extra Cheddar Cheese Slice', priceDelta: 25 },
      { id: 'bg-patty', label: 'Double Grilled Patty', priceDelta: 55 },
      { id: 'bg-dip', label: 'Peri-Peri Jalapeno Dip', priceDelta: 20 },
    ],
    noteLabel: 'Grill Preference (Optional)',
    notePlaceholder: 'e.g., No onion, light mayo, or extra toasted bun',
    quickNotes: ['No Onion', 'Light Mayo', 'Extra Toasted'],
    dietaryCue: 'Freshly Grilled · Soft Brioche Bun',
    showJainTag: true,
  },
  'Maggi & Snacks': {
    addonTitle: 'Kitchen Add-ons',
    addons: [
      { id: 'sn-cheese', label: 'Extra Melted Cheese Pull', priceDelta: 30 },
      { id: 'sn-chutney', label: 'Extra Fiery Momo Chutney', priceDelta: 15 },
      { id: 'sn-mayo', label: 'Smoky Tandoori Mayo Dip', priceDelta: 20 },
    ],
    noteLabel: 'Taste & Spice Note (Optional)',
    notePlaceholder: 'e.g., Less spicy, extra crispy, or dips on the side',
    quickNotes: ['Less Spicy', 'Extra Crispy', 'Jain Prep'],
    showJainTag: true,
  },
  Pizza: {
    variantTitle: 'Choose Pizza Size',
    variants: [
      { id: 'pz-8', label: '8" Regular · 6 Slices', priceDelta: 0 },
      { id: 'pz-10', label: '10" Medium · 8 Slices', priceDelta: 80 },
    ],
    addonTitle: 'Oven Toppings',
    addons: [
      { id: 'pz-burst', label: 'Molten Cheese Burst Crust', priceDelta: 60 },
      { id: 'pz-mozz', label: 'Extra Stretchy Mozzarella', priceDelta: 35 },
      { id: 'pz-paneer', label: 'Roasted Malai Paneer Cubes', priceDelta: 40 },
    ],
    noteLabel: 'Crust & Spice Note (Optional)',
    notePlaceholder: 'e.g., Well-done crisp crust, extra oregano, or Jain prep',
    quickNotes: ['Extra Crisp Crust', 'Extra Oregano', 'Jain Prep'],
    dietaryCue: 'Hand-Stretched · Baked Fresh',
    showJainTag: true,
  },
  'Birthday Cakes': {
    variantTitle: 'Select Cake Weight',
    variants: [
      { id: 'ck-500', label: '500g · Serves 5–6', priceDelta: 0 },
      { id: 'ck-1kg', label: '1 Kg · Serves 10–12', priceDelta: 340 },
    ],
    addonTitle: 'Celebration Extras',
    addons: [
      { id: 'ck-candle', label: 'Sparkle Candle + Knife Kit', priceDelta: 30 },
      { id: 'ck-topper', label: 'Happy Birthday Gold Topper', priceDelta: 40 },
    ],
    allowCakeMessage: true,
    noteLabel: 'Message on Cake (Free)',
    notePlaceholder: 'e.g., Happy Birthday Rohan! (max 40 chars)',
    quickNotes: ['Happy Birthday!', 'Happy Anniversary!', 'Congrats!'],
    dietaryCue: '100% Eggless · Fresh Sponge',
    showJainTag: false,
  },
};

export const DEFAULT_CUSTOM_CATEGORY_CONFIG: CategoryCustomizationConfig = {
  addonTitle: 'Kitchen Add-ons',
  addons: [
    { id: 'gen-cheese', label: 'Extra Cheese', priceDelta: 30 },
    { id: 'gen-dip', label: 'House Dip on the Side', priceDelta: 20 },
  ],
  noteLabel: 'Preparation Preference (Optional)',
  notePlaceholder: 'e.g., Less spicy, no onion, or extra crisp',
  quickNotes: ['Less Spicy', 'No Onion', 'Jain Prep'],
  showJainTag: true,
};

export function getCategoryCustomization(category: MenuCategory): CategoryCustomizationConfig {
  return CATEGORY_CUSTOMIZATIONS[category] || DEFAULT_CUSTOM_CATEGORY_CONFIG;
}

export const SEED_IMAGES_MAP: Record<string, string[]> = {
  'item-1': [
    '/src/assets/images/dish_cold_coffee_1797268105020.jpg',
    '/src/assets/images/cold_coffee_pour_1797319512014.jpg',
    '/src/assets/images/cold_coffee_topview_1797319513102.jpg',
  ],
  'item-2': [
    '/src/assets/images/dish_paneer_burger_1797268107377.jpg',
    '/src/assets/images/paneer_burger_cross_section_1797319516043.jpg',
  ],
  'item-3': [
    '/src/assets/images/dish_farmhouse_pizza_1797268109207.jpg',
    '/src/assets/images/margherita_cheese_pull_1797319511437.jpg',
    '/src/assets/images/margherita_overhead_flatlay_1797319512385.jpg',
  ],
  'item-4': [
    '/src/assets/images/dish_hazelnut_coffee_1797298643852.jpg',
    '/src/assets/images/cold_coffee_topview_1797319513102.jpg',
    '/src/assets/images/cold_coffee_pour_1797319512014.jpg',
  ],
  'item-5': [
    '/src/assets/images/dish_oreo_shake_1797269350196.jpg',
    '/src/assets/images/cold_coffee_pour_1797319512014.jpg',
  ],
  'item-6': [
    '/src/assets/images/dish_aloo_burger_1797298643933.jpg',
    '/src/assets/images/paneer_burger_cross_section_1797319516043.jpg',
  ],
  'item-7': [
    '/src/assets/images/dish_chicken_burger_1797298645577.jpg',
    '/src/assets/images/paneer_burger_cross_section_1797319516043.jpg',
  ],
  'item-8': [
    '/src/assets/images/dish_masala_maggi_1797269343708.jpg',
    '/src/assets/images/maggi_cheese_lift_1797319516583.jpg',
  ],
  'item-9': [
    '/src/assets/images/dish_kurkure_momos_1797269344509.jpg',
    '/src/assets/images/kurkure_momos_dip_1797319514334.jpg',
  ],
  'item-10': [
    '/src/assets/images/dish_periperi_fries_1797269355069.jpg',
    '/src/assets/images/kurkure_momos_dip_1797319514334.jpg',
  ],
  'item-11': [
    '/src/assets/images/dish_paneer_sandwich_1797269353137.jpg',
    '/src/assets/images/paneer_burger_cross_section_1797319516043.jpg',
  ],
  'item-12': [
    '/src/assets/images/dish_margherita_pizza_1797298642256.jpg',
    '/src/assets/images/margherita_cheese_pull_1797319511437.jpg',
    '/src/assets/images/margherita_overhead_flatlay_1797319512385.jpg',
  ],
  'item-13': [
    '/src/assets/images/dish_truffle_cake_1797269345441.jpg',
    '/src/assets/images/truffle_cake_slice_1797319518437.jpg',
  ],
  'item-14': [
    '/src/assets/images/dish_butterscotch_cake_1797298644340.jpg',
    '/src/assets/images/truffle_cake_slice_1797319518437.jpg',
  ],
};

export const SEED_IMAGE_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(SEED_IMAGES_MAP).map(([id, list]) => [id, list[0]])
);

export const SEED_MENU_ITEMS: MenuItem[] = [
  {
    id: 'item-1',
    name: 'Classic Cold Coffee',
    category: 'Cold Coffee',
    price: 99,
    description: 'Double-shot espresso blended creamy with chilled milk and finished with dark cocoa.',
    isVeg: true,
    isBestseller: true,
    isInStock: true,
    imageUrl: SEED_IMAGE_MAP['item-1'],
    images: SEED_IMAGES_MAP['item-1'],
    prepTime: '5–8 mins',
    servingSize: '350 ml chilled glass',
  },
  {
    id: 'item-2',
    name: 'Double Cheese Paneer Burger',
    category: 'Burgers',
    price: 139,
    description: 'Char-grilled smoky paneer patty layered with double melted cheddar and house herb mayo.',
    isVeg: true,
    isBestseller: true,
    isInStock: true,
    imageUrl: SEED_IMAGE_MAP['item-2'],
    images: SEED_IMAGES_MAP['item-2'],
    prepTime: '12–15 mins',
    servingSize: '1 jumbo burger',
    spiceLevel: 'Medium',
  },
  {
    id: 'item-3',
    name: 'Farmhouse Veggie Pizza (8")',
    category: 'Pizza',
    price: 219,
    description: 'Hand-stretched thin crust baked crisp with roasted paneer, sweet corn, bell peppers & mozzarella.',
    isVeg: true,
    isBestseller: true,
    isInStock: true,
    isJainAvailable: true,
    imageUrl: SEED_IMAGE_MAP['item-3'],
    images: SEED_IMAGES_MAP['item-3'],
    prepTime: '15–18 mins',
    servingSize: '8 inch · 6 slices',
    spiceLevel: 'Mild',
  },
  {
    id: 'item-4',
    name: 'Roasted Hazelnut Cold Coffee',
    category: 'Cold Coffee',
    price: 129,
    description: 'Chilled house espresso whipped silky with roasted hazelnut syrup and light cream foam.',
    isVeg: true,
    isBestseller: false,
    isInStock: true,
    imageUrl: SEED_IMAGE_MAP['item-4'],
    images: SEED_IMAGES_MAP['item-4'],
    prepTime: '5–8 mins',
    servingSize: '350 ml chilled glass',
  },
  {
    id: 'item-5',
    name: 'Oreo KitKat Thick Shake',
    category: 'Cold Coffee',
    price: 149,
    description: 'Velvety dark chocolate shake spun thick with crushed Oreo cookies and crispy KitKat.',
    isVeg: true,
    isBestseller: true,
    isInStock: true,
    imageUrl: SEED_IMAGE_MAP['item-5'],
    images: SEED_IMAGES_MAP['item-5'],
    prepTime: '6–8 mins',
    servingSize: '350 ml frosted glass',
  },
  {
    id: 'item-6',
    name: 'Crispy Aloo Tikki Burger',
    category: 'Burgers',
    price: 79,
    description: 'Golden spiced potato patty with crisp lettuce, fresh onion rings and tangy burger sauce.',
    isVeg: true,
    isBestseller: false,
    isInStock: true,
    imageUrl: SEED_IMAGE_MAP['item-6'],
    images: SEED_IMAGES_MAP['item-6'],
    prepTime: '10–12 mins',
    servingSize: '1 regular burger',
    spiceLevel: 'Mild',
  },
  {
    id: 'item-7',
    name: 'Smoky Peri-Peri Chicken Burger',
    category: 'Burgers',
    price: 159,
    description: 'Flame-grilled peri-peri chicken fillet topped with crunchy jalapeno slaw on toasted brioche.',
    isVeg: false,
    isBestseller: false,
    isInStock: true,
    imageUrl: SEED_IMAGE_MAP['item-7'],
    images: SEED_IMAGES_MAP['item-7'],
    prepTime: '14–16 mins',
    servingSize: '1 jumbo burger',
    spiceLevel: 'Spicy',
  },
  {
    id: 'item-8',
    name: 'Double Masala Cheese Maggi',
    category: 'Maggi & Snacks',
    price: 89,
    description: 'Hot cafe-style masala Maggi tossed with salted butter, crisp veggies and melted cheddar.',
    isVeg: true,
    isBestseller: true,
    isInStock: true,
    isJainAvailable: true,
    imageUrl: SEED_IMAGE_MAP['item-8'],
    images: SEED_IMAGES_MAP['item-8'],
    prepTime: '8–10 mins',
    servingSize: '1 generous bowl',
    spiceLevel: 'Medium',
  },
  {
    id: 'item-9',
    name: 'Kurkure Paneer Momos (8 Pcs)',
    category: 'Maggi & Snacks',
    price: 129,
    description: 'Extra-crunchy fried paneer momos dusted with peri-peri spice, served with fiery chili chutney & mayo.',
    isVeg: true,
    isBestseller: true,
    isInStock: true,
    imageUrl: SEED_IMAGE_MAP['item-9'],
    images: SEED_IMAGES_MAP['item-9'],
    prepTime: '12–15 mins',
    servingSize: '8 crispy pcs · 2 dips',
    spiceLevel: 'Spicy',
  },
  {
    id: 'item-10',
    name: 'Peri-Peri Loaded French Fries',
    category: 'Maggi & Snacks',
    price: 109,
    description: 'Golden skin-on potato fries tossed in zesty peri-peri masala with warm liquid cheese dip.',
    isVeg: true,
    isBestseller: false,
    isInStock: true,
    isJainAvailable: true,
    imageUrl: SEED_IMAGE_MAP['item-10'],
    images: SEED_IMAGES_MAP['item-10'],
    prepTime: '8–10 mins',
    servingSize: 'Large basket · cheese dip',
    spiceLevel: 'Medium',
  },
  {
    id: 'item-11',
    name: 'Tandoori Paneer Grilled Sandwich',
    category: 'Maggi & Snacks',
    price: 119,
    description: 'Three-layer butter-grilled jumbo sandwich stuffed with smoky paneer tikka and mint chutney.',
    isVeg: true,
    isBestseller: false,
    isInStock: false,
    isJainAvailable: true,
    imageUrl: SEED_IMAGE_MAP['item-11'],
    images: SEED_IMAGES_MAP['item-11'],
    prepTime: '10–12 mins',
    servingSize: '2 jumbo halves · mint dip',
    spiceLevel: 'Medium',
  },
  {
    id: 'item-12',
    name: 'Classic Margherita Pizza (8")',
    category: 'Pizza',
    price: 169,
    description: 'Hand-stretched thin crust baked crisp with slow-simmered tomato sauce, melted mozzarella & fresh basil.',
    isVeg: true,
    isBestseller: false,
    isInStock: true,
    isJainAvailable: true,
    imageUrl: SEED_IMAGE_MAP['item-12'],
    images: SEED_IMAGES_MAP['item-12'],
    prepTime: '14–16 mins',
    servingSize: '8 inch · 6 slices',
    spiceLevel: 'Mild',
  },
  {
    id: 'item-13',
    name: 'Chocolate Truffle Cake (500g)',
    category: 'Birthday Cakes',
    price: 399,
    description: 'Moist dark chocolate sponge layered with silky Belgian ganache — freshly frosted & 100% eggless.',
    isVeg: true,
    isBestseller: true,
    isInStock: true,
    isEggless: true,
    imageUrl: SEED_IMAGE_MAP['item-13'],
    images: SEED_IMAGES_MAP['item-13'],
    prepTime: 'Ready in 20 mins',
    servingSize: '500g · Serves 5–6',
  },
  {
    id: 'item-14',
    name: 'Butterscotch Crunch Cake (500g)',
    category: 'Birthday Cakes',
    price: 379,
    description: 'Light vanilla cream sponge topped with golden caramelized praline crunch — 100% eggless.',
    isVeg: true,
    isBestseller: false,
    isInStock: true,
    isEggless: true,
    imageUrl: SEED_IMAGE_MAP['item-14'],
    images: SEED_IMAGES_MAP['item-14'],
    prepTime: 'Ready in 25 mins',
    servingSize: '500g · Serves 5–6',
  },
];

export const HOUSE_PAIRINGS: HousePairing[] = [
  {
    id: 'pair-coffee-maggi',
    title: 'Cold Coffee + Cheese Maggi',
    subtitle: 'Classic 350 ml Cold Coffee paired with hot Double Masala Cheese Maggi.',
    itemIds: ['item-1', 'item-8'],
    note: 'Most paired afternoon order',
  },
  {
    id: 'pair-pizza-momos',
    title: 'Farmhouse Pizza + Kurkure Momos',
    subtitle: '8" Veggie Pizza & 8 crisp Paneer Momos — unlocks free delivery.',
    itemIds: ['item-3', 'item-9'],
    note: 'Serves 2–3 · Free delivery',
  },
  {
    id: 'pair-burger-shake',
    title: 'Paneer Burger + Oreo Thick Shake',
    subtitle: 'Double Cheese Paneer Burger paired with our frosted Oreo KitKat Shake.',
    itemIds: ['item-2', 'item-5'],
    note: 'Grill & shake classic',
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 'ord-seed-103',
    orderNumber: 103,
    orderType: 'delivery',
    customerName: 'Rohan Shekhawat',
    customerPhone: '9829411220',
    deliveryAddress: 'Plot 22, Near Road No. 2, Indira Nagar, Jhunjhunu',
    gpsMapsLink: 'https://maps.google.com/?q=28.1289,75.3995',
    cookingNote: 'Less ice in cold coffee please',
    items: [
      {
        productId: 'item-1',
        name: 'Classic Cold Coffee',
        price: 129,
        qty: 2,
        isVeg: true,
        customizationSummary: 'Regular (350 ml) + Vanilla Ice Cream Scoop',
      },
      { productId: 'item-2', name: 'Double Cheese Paneer Burger', price: 139, qty: 1, isVeg: true },
    ],
    subtotal: 397,
    deliveryFee: 0,
    totalAmount: 397,
    paymentMethod: 'upi_qr',
    paymentStatus: 'pending_verify',
    upiPaidConfirmed: true,
    upiRefCode: 'ORD-103',
    upiUtr: '434918276510',
    status: 'New',
    createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-seed-102',
    orderNumber: 102,
    orderType: 'dine_in',
    customerName: 'Ananya Sharma',
    customerPhone: '9660522341',
    tableNumber: 'Table 4',
    items: [
      { productId: 'item-3', name: 'Farmhouse Veggie Pizza (8")', price: 219, qty: 1, isVeg: true },
      { productId: 'item-8', name: 'Double Masala Cheese Maggi', price: 89, qty: 1, isVeg: true },
    ],
    subtotal: 308,
    deliveryFee: 0,
    totalAmount: 308,
    paymentMethod: 'cod',
    paymentStatus: 'unpaid',
    codChangeNote: 'Pay at Counter',
    status: 'Preparing',
    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-seed-101',
    orderNumber: 101,
    orderType: 'pickup',
    customerName: 'Vikram Singh',
    customerPhone: '9414088761',
    pickupTime: 'In 20 mins',
    items: [
      {
        productId: 'item-13',
        name: 'Chocolate Truffle Cake (500g)',
        price: 399,
        qty: 1,
        isVeg: true,
        customizationSummary: '500g Classic · Msg: Happy Birthday Mom',
      },
    ],
    subtotal: 399,
    deliveryFee: 0,
    totalAmount: 399,
    paymentMethod: 'upi_qr',
    paymentStatus: 'paid',
    upiPaidConfirmed: true,
    upiRefCode: 'ORD-101',
    upiUtr: '434912904418',
    paymentVerifiedAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    status: 'Delivered',
    createdAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
  },
];

export const AMBIENCE_GALLERY: AmbiencePhoto[] = [
  {
    id: 'amb-1',
    title: 'Sunlit Hangout Seating',
    subtitle: 'Warm cane chairs & group tables for college squads and families',
    imageUrl: '/src/assets/images/ambience_cafe_seating_1797268108601.jpg',
  },
  {
    id: 'amb-2',
    title: 'Live Espresso & Cake Bar',
    subtitle: 'Freshly pulled espresso shots and eggless truffle bakes all day',
    imageUrl: '/src/assets/images/ambience_coffee_bar_1797268110598.jpg',
  },
  {
    id: 'amb-3',
    title: 'Evening Celebration Table',
    subtitle: 'Warm brass pendant lighting & cozy birthday seating for groups',
    imageUrl: '/src/assets/images/ambience_evening_glow_1797298646858.jpg',
  },
  {
    id: 'amb-4',
    title: 'Golden Hour Brew Counter',
    subtitle: 'Handcrafted cold brews, flaky pastries & evening conversations',
    imageUrl: '/src/assets/images/hero_cafe_counter_1797268107769.jpg',
  },
];

export const CUSTOMER_REVIEWS: CafeReview[] = [
  {
    id: 'rev-1',
    author: 'Priya Jangid',
    area: 'Indira Nagar, Jhunjhunu',
    rating: 5,
    quote:
      'Ordered directly from their website and saved almost ₹120 compared to delivery apps. The Cold Coffee and Paneer Burger arrived piping hot in 25 minutes.',
    orderedItem: 'Classic Cold Coffee · Paneer Burger',
  },
  {
    id: 'rev-2',
    author: 'Karanveer Singh',
    area: 'Near Morarka College',
    rating: 5,
    quote:
      'Best hangout spot in Jhunjhunu for birthday surprises. Booked a table for 10 friends right on WhatsApp and the eggless Truffle Cake was super fresh.',
    orderedItem: 'Birthday Table · Truffle Cake',
  },
  {
    id: 'rev-3',
    author: 'Neha Agarwal',
    area: 'Station Road, Jhunjhunu',
    rating: 5,
    quote:
      'Love that they have a Pure Veg toggle right at the top and zero hidden packaging fees. Farmhouse Pizza crust is genuinely crispy every single time.',
    orderedItem: 'Farmhouse Veggie Pizza · Kurkure Momos',
  },
];
