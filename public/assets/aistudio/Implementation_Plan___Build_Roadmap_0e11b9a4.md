# Implementation Plan & Build Roadmap
**Project:** Local Cafe Direct Ordering & WhatsApp Storefront (Jhunjhunu / Sikar)  
**Document:** `implementation.md`  
**Execution Strategy:** 4-Day Fast-Track MVP (Sample-First Gate -> Supabase Integration -> QA & Handover)  
**Companion Docs:** `cafe_ordering_prd_v2.md`, `app_flow.md`, `trd.md`  

---

## 1. Execution Philosophy: Why Phased Implementation Matters

Because the client has requested a **visual sample before confirming the project** and the total timeline is **3–4 days**, we must **not** build the backend first. Instead, follow this strict 4-phase execution sequence:

1. **Phase 1 (Day 1 — Gate 1):** Build a fast, clickable UI prototype using local mock data (`mock_menu_data`) so you can show the client a live mobile preview within hours, get their final **"Yes"**, and collect the advance payment.
2. **Phase 2 (Day 2):** Connect Supabase (`shop_settings`, `products`, `orders`) and complete the Customer Storefront, Cart, Guest Checkout, GPS pin, and WhatsApp Order Slip flow.
3. **Phase 3 (Day 3):** Build the mobile-first `/admin` panel (PIN login, Live Orders queue, Unlimited Menu CRUD + WebP image compression, and Store Settings).
4. **Phase 4 (Day 4):** End-to-end 4G mobile QA testing, uploading initial cafe menu & QR code, and giving the owner a 10-minute walkthrough.

---

## 2. Phase-by-Phase Build Tasks (AntiGravity Execution Guide)

### Phase 1: Clickable Client Approval Sample (Day 1 — Before Backend)
*Goal: Impress the client with a live mobile-first demo showing both the customer ordering experience and how easily they can manage their own menu.*

* **Task 1.1 — Project Setup & Responsive Shell:**
  * Initialize frontend app with clean mobile-first layout (full-width on mobile, centered `480px` app-frame or clean responsive container on desktop).
  * Set up routing for `/` (Customer Storefront) and `/admin` (Owner Panel).
* **Task 1.2 — Seed Realistic Jhunjhunu Cafe Mock Data:**
  * Populate 12–15 realistic items across popular local categories (`Bestsellers`, `Cold Coffee`, `Shakes`, `Burgers`, `Pizza`, `Momos`, `Combos`, `Cakes`) using the seed list in **Section 4** below.
* **Task 1.3 — Customer Storefront UI (`/`):**
  * Top Sticky Header (`Cafe Name`, `🟢 Open Now` pill, `Call` icon, `Share` icon).
  * Hero Direct-Savings Strip + Offers Carousel + `Book a Table / Party` CTA.
  * 3-Way Order Type Toggle (`Delivery` | `Self-Pickup` | `Dine-in`).
  * Sticky Search Bar + `Pure Veg Only` toggle + Horizontal Category Pills.
  * Menu Item Cards with FSSAI Veg/Non-Veg dots, Bestseller tag, price, image fallback icon, and interactive `+ ADD` -> `- 1 +` stepper.
  * Birthday / Party Inquiry Strip + Ambience Gallery + Reviews + Footer.
  * Floating Sticky Cart Bar -> Slide-up Checkout Drawer (3-field form + COD/UPI QR preview + Demo Order Confirmation).
* **Task 1.4 — Mock `/admin` Preview Screen:**
  * Build the UI for `/admin` (`Orders` tab + `Menu` tab with working `In Stock` toggle and `+ Add Product` modal using local state) so the client sees live how they will update rates and photos later.
* **GATE 1 CHECKPOINT:** Share live preview link with client -> Get approval & advance before starting Phase 2.

---

### Phase 2: Supabase Setup & Customer Ordering Engine (Day 2)
*Goal: Replace mock data with live Supabase persistence so orders and menu items are stored securely in the cloud.*

* **Task 2.1 — Supabase Project Configuration:**
  * Create a new Supabase project (Mumbai `ap-south-1` region for lowest latency in Rajasthan).
  * Run the SQL script from `trd.md` (Section 3) to create `shop_settings`, `products`, and `orders`.
  * Create two public Storage buckets: `product-images` and `store-assets`.
  * Configure Row-Level Security (RLS) policies and the `verify_admin_pin` RPC function from `trd.md` (Section 4).
* **Task 2.2 — Connect Customer Storefront to Supabase:**
  * Fetch `shop_settings` and `products` on mount (`Promise.all`).
  * Bind live `is_open` status: if `false`, show `Currently Closed` banner and disable `+ ADD` buttons.
  * Bind live `is_in_stock` status: render `Out of Stock` disabled state on unavailable items.
  * Persist cart in `localStorage` (`cafe_cart_v1`) and reconcile against live product stock on page load.
* **Task 2.3 — Live Checkout & WhatsApp Integration:**
  * Implement form validation (10-digit Indian mobile regex, address min-length, dynamic fields for Delivery/Pickup/Dine-in).
  * Implement `📍 Share Current GPS Location` (`navigator.geolocation`) appending Google Maps link.
  * On `Place Order`: Insert row into Supabase `orders` table -> retrieve `order_number` -> clear cart -> show `#ORD-XXX` confirmation -> trigger `buildWhatsAppOrderUrl()` (`wa.me` deep link).
* **Task 2.4 — Table & Party Inquiry WhatsApp Trigger:**
  * Connect the Birthday/Table Booking bottom sheet to format inquiry details and open `wa.me` directly to `shop_settings.whatsapp_number`.

---

### Phase 3: Owner Admin Panel & Image Pipeline (Day 3)
*Goal: Deliver a zero-training, thumb-friendly mobile admin panel for the cafe owner.*

* **Task 3.1 — PIN Gate & Session Handling:**
  * Build `/admin` PIN login screen calling `supabase.rpc('verify_admin_pin', { input_pin })`.
  * Store verified session state cleanly with a `Logout` button.
* **Task 3.2 — Master Shop Switch & Live Orders Queue:**
  * Top bar `Accepting Orders: ON/OFF` switch updating `shop_settings.is_open`.
  * `Orders` tab fetching newest-first orders with status filters (`All`, `New`, `Preparing`, `Out for Delivery`, `Delivered`).
  * Subscribe to Supabase Realtime (`INSERT` on `orders`) + 30-second fallback polling so new orders appear automatically.
  * Add 1-tap `Call Customer` (`tel:`), 1-tap `Open Maps Pin`, and status update dropdown.
* **Task 3.3 — Unlimited Menu CRUD & WebP Image Compression:**
  * Build HTML5 `<canvas>` image compressor utility (`max 800px`, `image/webp`, quality `0.78`, target `< 200KB`).
  * Build `Add / Edit Product` modal: Name, Category (select existing or type new category), Price, Veg/Non-Veg, Bestseller toggle, Description, and optional Image Upload to `product-images` bucket.
  * Build instant `In Stock / Out of Stock` toggle switch on every product row.
  * Handle old image cleanup from Storage when replacing or deleting a product.
* **Task 3.4 — Store & Delivery Settings Tab:**
  * Form to update `cafe_name`, `whatsapp_number`, `call_number`, `upi_qr_url` (with QR image uploader to `store-assets`), `upi_id`, `min_order_amount`, `delivery_charge`, `delivery_area_note`, `cafe_address`, `opening_hours`, and `admin_pin`.

---

### Phase 4: QA Testing, Seeding & Client Handover (Day 4)
*Goal: Verify every edge case on real mobile devices and hand over a launch-ready product.*

* **Task 4.1 — End-to-End Mobile Testing (4G Network):**
  * Test full order flows across all 3 modes (`Delivery`, `Self-Pickup`, `Dine-in`) and both payment methods (`COD`, `UPI QR`).
  * Verify WhatsApp message formatting on both Android and iOS WhatsApp.
  * Test edge cases: Shop Closed state, Out-of-Stock item in saved cart, missing product photo fallback, GPS permission denied, and 8MB photo upload compression.
* **Task 4.2 — Production Data Setup:**
  * Insert initial menu items into Supabase `products` table (using compressed WebP images).
  * Upload client's real UPI QR code and set their WhatsApp number & custom Admin PIN.
* **Task 4.3 — Owner Walkthrough (10-Minute Training):**
  * Show the owner how to bookmark `/admin` on their phone home screen (`Add to Home Screen`).
  * Walk them through 4 daily actions: (1) Opening/Closing shop, (2) Receiving WhatsApp order & updating status, (3) Marking an item Out of Stock, (4) Adding a new dish with photo.

---

## 3. Master AntiGravity Prompt (Copy-Paste Ready)

Use this prompt in AntiGravity once you are ready to generate the build:

```text
Build a mobile-first "Local Cafe Direct Ordering & WhatsApp Storefront" web application following the specifications in cafe_ordering_prd_v2.md, app_flow.md, and trd.md.

Key Architectural & UX Requirements:
1. Two main routes:
   - `/` (Customer Storefront): App-like single-page experience (centered 480px container on desktop, full width on mobile) with warm appetizing cafe styling.
   - `/admin` (Owner Admin Panel): PIN-protected, thumb-friendly mobile dashboard.
2. Customer Storefront Features:
   - Sticky Header with Cafe Name, live Open/Closed badge, Call button, and Share button.
   - Direct-Savings Hero Strip, horizontal Offers slider, and "Book a Table / Party" bottom sheet (sends formatted inquiry to WhatsApp).
   - 3-Way Order Type Switcher: Home Delivery, Self-Pickup, Dine-in.
   - Sticky Search bar, Pure Veg Only toggle, and horizontal scrollable Category pills + floating Menu quick-jump button.
   - Menu cards with Veg/Non-Veg FSSAI dot, Bestseller tag, price, description, optional image with clean fallback icon, and interactive `+ ADD` -> `- 1 +` stepper.
   - Persistent localStorage Cart -> Slide-up Checkout Drawer with dynamic fields (Address + GPS pin for Delivery, Pickup Time for Pickup, Table No. for Dine-in), COD & expandable UPI QR Code payment options, and automated `wa.me` WhatsApp order slip generation after saving to Supabase.
   - Ambience photo gallery, Google reviews strip, and Store Info footer.
3. Supabase Integration (`trd.md`):
   - Connect to `shop_settings`, `products`, and `orders` tables and `product-images` / `store-assets` storage buckets.
   - Include client-side HTML5 canvas WebP image compression (<200KB, max 800px) before uploading images in `/admin`.
   - Include Realtime order updates + polling in `/admin` Orders tab, instant In-Stock toggles, unlimited Product CRUD, Master Shop Open/Closed switch, and Store Settings editor.

Start by setting up the clean UI and Supabase client structure cleanly with zero placeholder "Lorem Ipsum" text.
```

---

## 4. Realistic Jhunjhunu Cafe Seed Menu (For Sample & Launch)

Use these 14 localized items so the sample feels authentic to a Jhunjhunu/Sikar cafe:

| # | Dish Name | Category | Price (₹) | Veg | Bestseller | Short Description |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Classic Cold Coffee** | Cold Coffee | 99 | Yes | Yes | Thick, creamy blended coffee topped with choco powder |
| 2 | **Hazelnut Cold Coffee** | Cold Coffee | 129 | Yes | No | Rich roasted hazelnut flavor blended with chilled espresso |
| 3 | **Oreo KitKat Shake** | Shakes | 139 | Yes | Yes | Loaded chocolate shake crushed with Oreo & KitKat |
| 4 | **Strawberry Thick Shake** | Shakes | 119 | Yes | No | Refreshing creamy strawberry shake topped with syrup |
| 5 | **Crispy Aloo Tikki Burger** | Burgers | 79 | Yes | No | Golden herb potato patty with fresh veggies & house mayo |
| 6 | **Double Cheese Paneer Burger** | Burgers | 139 | Yes | Yes | Spicy grilled paneer patty with double melted cheese slice |
| 7 | **Margherita Cheese Pizza (8")** | Pizza | 169 | Yes | No | Classic crispy base loaded with 100% mozzarella cheese |
| 8 | **Farmhouse Veggie Pizza (8")** | Pizza | 219 | Yes | Yes | Onion, capsicum, sweet corn, paneer & extra cheese |
| 9 | **Veg Steamed Momos (8 Pcs)** | Momos | 89 | Yes | No | Soft juicy veggie momos served with spicy red chutney |
| 10 | **Kurkure Paneer Momos (8 Pcs)** | Momos | 129 | Yes | Yes | Crunchy fried paneer momos tossed in peri-peri masala |
| 11 | **Tandoori Paneer Grilled Sandwich** | Sandwiches | 119 | Yes | No | 3-layer jumbo sandwich stuffed with smoky paneer tikka |
| 12 | **Peri-Peri French Fries** | Snacks | 99 | Yes | No | Crispy salted fries dusted with tangy peri-peri spice |
| 13 | **Student Hangout Combo** | Combos | 179 | Yes | Yes | 1 Aloo Tikki Burger + Medium Fries + 1 Classic Cold Coffee |
| 14 | **Chocolate Truffle Cake (500g)** | Cakes | 399 | Yes | Yes | Freshly baked rich dark chocolate cake for celebrations |

---

## 5. Pre-Launch QA Checklist (Sign-Off Before Handover)

- [ ] **Storefront Load Speed:** Loads in under 2.5 seconds on mobile 4G.
- [ ] **Shop Closed Behavior:** Turning off `Accepting Orders` in `/admin` immediately blocks adding items on `/`.
- [ ] **All 3 Order Modes Tested:** Delivery (with & without GPS), Self-Pickup, and Dine-in all save cleanly to `orders` table and format correctly in WhatsApp.
- [ ] **Both Payment Modes Tested:** COD and UPI QR display correctly; QR image loads fast and is scannable.
- [ ] **Unlimited Menu & Stock Test:** Adding a new category + item in `/admin` appears immediately on `/`; toggling `Out of Stock` disables ordering immediately.
- [ ] **Missing Photo Resilience:** Item created without a photo renders a clean icon placeholder with zero broken image symbols.
- [ ] **Mobile Image Upload:** Uploading a 5MB+ phone camera photo compresses to `<200KB` WebP before uploading to Supabase Storage.
- [ ] **Owner Home Screen Shortcut:** `/admin` added to owner's smartphone home screen and tested with their final PIN.