# App Flow: Sitemap, Information Architecture & User Flows
**Project:** Local Cafe Direct Ordering & WhatsApp Storefront (Jhunjhunu / Sikar)  
**Document:** `app_flow.md`  
**Role:** Senior UI/UX Designer Blueprint  
**Companion Doc:** `cafe_ordering_prd_v2.md`  

---

## 1. UX Rationale: Why This Flow Is the Best Choice

Before mapping screens, here is the **Senior UX decision** behind choosing a **Single-Page App-Like Storefront + Bottom Sheets + Minimalist `/admin`** over a traditional multi-page e-commerce website:

| Approach | Why It Fails for Tier-2 Local Cafes | Why Our Chosen Flow Wins |
| :--- | :--- | :--- |
| **Traditional Multi-Page E-Commerce** (Home -> Category Page -> Product Detail Page -> Cart Page -> Login -> Checkout) | 6–8 page reloads on 4G mobile data. High drop-off rate. Users hate waiting for product pages just to order a ₹99 Cold Coffee. | **Zero-Reload Single-Page Storefront:** Menu is immediately visible. Adding items takes 1 tap (`+ ADD`). Checkout slides up as a clean **Bottom Sheet / Drawer**—cutting ordering time to **under 45 seconds**. |
| **Mandatory Login / OTP** | Local customers abandon carts if asked for OTP/passwords on a new cafe website. | **Guest Checkout First:** Only 3 fields (Name, Phone, Address/Table) + 1 tap to order. Zero friction. |
| **Complex POS Admin Dashboard** | Busy cafe owners on smartphones get overwhelmed by multi-tab analytics, sidebars, and nested menus. | **2-Tab Mobile Admin (`/admin`):** Master `Open/Closed` switch at the top + `Orders` and `Menu` tabs. Works with one thumb while standing at the counter. |
| **Dashboard-Only Notifications** | Owner misses orders if they aren't staring at the browser tab. | **Hybrid WhatsApp + Admin:** Order saves to Admin *and* triggers an instant WhatsApp slip—combining zero missed orders with full self-service menu control. |

---

## 2. Complete Sitemap (Every Route, Modal & Drawer)

To keep navigation ultra-fast, the entire application uses **only 2 primary URLs** (`/` for Customers and `/admin` for the Owner), with all secondary actions handled via **smooth Bottom Sheets / Modals** (no jarring page reloads).

```text
CAFE WEB APP
│
├── [ / ] CUSTOMER STOREFRONT (Single-Page Scrollable Web App)
│   ├── 1. Top Sticky Header (Logo, Live Open/Closed Badge, Call/WhatsApp Quick Action)
│   ├── 2. Hero & Offers Strip (Value Prop + Combos Slider + "Book a Table" CTA)
│   ├── 3. Order Type Switcher (Home Delivery | Self-Pickup | Dine-in)
│   ├── 4. Sticky Search & Filter Bar (Search Input, Pure Veg Toggle, Horizontal Category Pills)
│   ├── 5. Categorized Menu Feed (Unlimited Products, Accordion/Sectioned List)
│   │   └── [Modal] Quick Item Preview (Optional tap on item image/title for full description)
│   ├── 6. Birthday / Party & Table Booking Strip
│   │   └── [Bottom Sheet] Table & Party Inquiry Form -> WhatsApp Redirect
│   ├── 7. Ambience Gallery & Google Reviews Section
│   ├── 8. Cafe Info & Footer (Address, Map Pin, Timings, FSSAI, Instagram, Admin Link)
│   │
│   ├── [Floating Bar] Sticky Cart Summary Bar (Visible when Cart >= 1 item)
│   │   └── [Bottom Sheet / Drawer] Cart & Guest Checkout
│   │       ├── Step A: Cart Review (Items, Qty Steppers, Cooking Note, Bill Summary)
│   │       ├── Step B: Customer & Fulfillment Details (Adapts to Delivery / Pickup / Dine-in)
│   │       ├── Step C: Payment Method Selection (COD | UPI QR Code Expandable View)
│   │       └── [Modal / Screen] Order Confirmed (#ORD-XXX + WhatsApp Trigger)
│   │
│   └── [Floating Button] Menu Jump-to-Category FAB (Quick category navigator for 50+ items)
│
└── [ /admin ] OWNER ADMIN PANEL (Password/PIN Protected, Mobile-First)
    ├── [Gate] Simple PIN / Password Login Screen
    └── [Authenticated Shell]
        ├── Top Bar: Cafe Name + Master Switch [Accepting Orders: ON / OFF] + Logout
        ├── Tab 1: Live Orders Queue
        │   ├── Filter Pills (All | New | Preparing | Out for Delivery | Delivered)
        │   └── Order Cards (Details, 1-Tap Call, 1-Tap WhatsApp, Status Dropdown)
        ├── Tab 2: Menu Manager (Unlimited Products)
        │   ├── Search + Category Filter + "+ Add New Product" CTA
        │   ├── Product Rows (Image, Name, Price, In-Stock Toggle, Edit, Delete)
        │   └── [Bottom Sheet / Modal] Add / Edit Product Form
        └── Tab 3: Store Settings (Lightweight)
            └── WhatsApp Number, UPI QR Upload, Delivery Radius Text, Min Order, Delivery Fee
```

---

## 3. Deep Information Architecture (Section-by-Section Breakdown)

Every section, component, click action, and micro-interaction is mapped below so there are **no empty gaps or undefined states**.

### A. Customer Storefront (`/`)

#### 1. Top Sticky Header (Height: ~56px)
* **Left:** Cafe Logo/Name (neutral placeholder ready for branding).
* **Center/Inline:** Live Status Pill — `🟢 Open Now` (green tint) or `🔴 Closed` (red tint).
* **Right:** Two icon buttons:
  * **Phone Icon** (`tel:` link) -> Opens native dialer for instant call.
  * **Share Icon** -> Uses native Web Share API to share cafe link on WhatsApp.

#### 2. Hero & Direct-Savings Banner
* **Top Trust Strip:** *"Direct Cafe Prices • 0% Extra App Fees • Fast Delivery in Jhunjhunu"*
* **Compact Offer Slider (Horizontal Swipe):** 2–3 appetizing cards (e.g., *"Flat 20% Off on First Direct Order"*, *"Free Delivery above ₹299"*, *"Student Combo @ ₹149"*).
* **Dual Quick Actions:** `[ Explore Menu ↓ ]` (smooth scrolls to menu) and `[ Book a Table / Party ]` (opens Party Inquiry Sheet).

#### 3. Order Type Switcher (Segmented Control)
* **3-Way Pill Toggle:** `🛵 Delivery` (Default) | `🛍️ Self-Pickup` | `🍽️ Dine-in`
* **Interaction:** Selecting a mode updates a subtle helper line below it (e.g., *"Delivered hot to your doorstep in Jhunjhunu"* / *"Skip the wait, pick up at counter"* / *"Order directly from your table"*) and dynamically adapts the Checkout form later.

#### 4. Sticky Search & Filter Bar (Sticks under Header on scroll)
* **Row 1:**
  * **Search Input:** *"Search Cold Coffee, Burger, Pizza..."* with live instant filtering and a clear (`×`) button.
  * **Pure Veg Toggle:** Green square-dot icon + switch (`Pure Veg`). Turning ON immediately hides all Non-Veg items.
* **Row 2 (Horizontal Scrollable Category Pills):**
  * `All`, `Bestsellers`, `Cold Coffee`, `Shakes`, `Burgers`, `Pizza`, `Momos`, `Combos`, `Cakes` (dynamically populated from Admin).
  * **Interaction:** Tapping any pill smoothly scrolls to that category section (or filters to it) and highlights the active pill.

#### 5. Categorized Menu Feed (Core Experience)
* **Section Header:** Category Name + Item Count (e.g., `Cold Coffee & Shakes (8)`).
* **Menu Item Card (Horizontal Layout — Zomato/Swiggy Mental Model):**
  * **Left Column (65% width):**
    * Veg (`🟢`) or Non-Veg (`🔺`) FSSAI icon + optional `★ Bestseller` gold badge.
    * **Dish Name** (Bold, 16px).
    * **Price** (Bold, e.g., `₹129`).
    * **Short Description** (Max 2 lines, muted text, e.g., *"Thick creamy cold coffee topped with choco chips"*).
  * **Right Column (35% width):**
    * Square rounded food image (`96x96px`, lazy-loaded WebP).
    * *Fallback State:* If no image is uploaded, displays a clean warm-tinted category icon placeholder (zero broken images).
    * **Action Button (Overlapping bottom edge of image):**
      * Default: **`+ ADD`** button.
      * Clicked: Morphs smoothly into a **`-  1  +`** quantity stepper with subtle haptic/scale feedback.
      * Out of Stock: Disabled grey pill **`Out of Stock`**.
      * Shop Closed: Disabled button **`Closed`**.

#### 6. Floating "Menu" Quick-Jump FAB (Bottom-Right)
* **Why:** When a cafe has 60–100+ unlimited products, scrolling back up is tiring.
* **Interaction:** Tapping `☰ Menu` opens a compact popover listing all categories with item counts. Tapping a category jumps straight to it and closes the popover.

#### 7. Birthday, Anniversary & Table Booking Strip
* **Visual:** Warm accent card placed cleanly after the first few menu categories (and linked from Hero).
* **Copy:** *"Planning a Birthday or Group Hangout? Book a table or custom cake directly on WhatsApp."*
* **CTA:** **`Book Table / Party ->`** -> Opens **Table & Party Inquiry Bottom Sheet**:
  * Fields: Name, Phone, Occasion (`Birthday` / `Anniversary` / `Friends Hangout` / `Family Dinner`), Date, Time, Guests Count (`2–50+`), Special Note (e.g., *"Need 1kg Chocolate Cake + Decor"*).
  * Submit CTA: **`Send Inquiry on WhatsApp`** -> Opens pre-filled WhatsApp message to Owner.

#### 8. Ambience Gallery & Reviews Section
* **Ambience:** Horizontal scrollable gallery of 4–5 cafe interior photos (tapping opens full-screen lightbox).
* **Reviews:** 3–4 highlighted Google Review cards (Star rating, Reviewer name, 2-line quote) + *"See all reviews on Google"* link.

#### 9. Cafe Info & Footer
* Full Address with nearby Jhunjhunu landmark + **`Get Directions (Google Maps)`** button.
* Opening Hours (e.g., *10:00 AM – 11:00 PM, Open All Days*).
* Clickable Phone Number, WhatsApp link, Instagram link.
* FSSAI License Number placeholder.
* Subtle bottom link: `Owner Login` -> routes to `/admin`.

#### 10. Floating Sticky Cart Bar & Checkout Drawer
* **Floating Cart Bar (Bottom of screen, appears when `cartCount > 0`):**
  * Left: `2 Items | ₹280`
  * Right: **`View Cart →`**
* **Checkout Bottom Sheet / Full-Height Drawer:**
  * **Section 1 — Order Summary:** List of added items with `- 1 +` steppers (setting qty to `0` removes item) + optional input *"Add cooking instructions (e.g., less ice, extra spicy)"*.
  * **Section 2 — Order Type Confirmation:** Shows selected mode (`Delivery` / `Self-Pickup` / `Dine-in`) with a 1-tap `Change` toggle.
  * **Section 3 — Guest Details Form (Dynamic):**
    * Full Name *(Required)*
    * 10-Digit Mobile Number *(Required, triggers numeric keypad)*
    * *If Delivery:* Full Address + Nearby Landmark *(Required, min 10 chars)* + **`📍 Share Current GPS Location`** button (appends Google Maps link automatically).
    * *If Self-Pickup:* Expected Pickup Time (`In 15 mins` / `In 30 mins` / `Custom`).
    * *If Dine-in:* Table Number *(Required)*.
  * **Section 4 — Payment Selection:**
    * **Option 1 (Default):** `💵 Cash on Delivery (COD)` (or `Pay at Counter` for Pickup/Dine-in).
    * **Option 2:** `📱 Pay via UPI / QR Code`
      * *Interaction:* Selecting this smoothly expands the Cafe's UPI QR Code image + a **`Download / Save QR`** button + clear helper text: *"Scan & pay via GPay/PhonePe/Paytm, then tap Place Order below. Owner will verify on UPI app."*
  * **Section 5 — Bill Breakdown & Primary CTA:**
    * Item Total + Delivery Charge (₹0 / Free by default) = **Grand Total**.
    * Full-width sticky button: **`Place Order • ₹280 →`**

#### 11. Order Confirmation Screen (Modal / Overlay)
* Animated Green Checkmark + **Order ID** (`#ORD-104`).
* Clear confirmation text: *"Order Received! We've sent your order to the cafe. You'll receive a call/delivery shortly."*
* Summary of items, total, and payment mode.
* **Primary Button:** **`Send Order Slip on WhatsApp`** (auto-triggers or 1-tap fallback to guarantee WhatsApp delivery).
* **Secondary Button:** `Back to Menu` (clears cart and returns to `/`).

---

### B. Owner Admin Panel (`/admin`)

#### 1. Admin Login Screen
* Clean centered card: Cafe Logo + `Owner Admin Access` + 4–6 digit PIN (or Password) input + **`Unlock Admin`** button.
* Error state: *"Incorrect PIN. Please try again."*

#### 2. Persistent Admin Top Bar
* Left: `Admin Panel`
* Right: **Master Shop Toggle** — `[ 🟢 Shop Open ]` / `[ 🔴 Shop Closed ]` (1-tap confirmation toast: *"Online orders are now paused"*).

#### 3. Bottom Navigation Bar (3 Tabs — Thumb-Friendly on Mobile)
1. **`Orders`** (with red badge count for `New` orders)
2. **`Menu`** (Unlimited products manager)
3. **`Settings`** (Store & delivery config)

#### 4. Tab 1: Live Orders Queue
* **Status Filter Pills:** `All`, `New`, `Preparing`, `Out for Delivery`, `Delivered`.
* **Order Card (Newest First):**
  * Top Row: `#ORD-104` • `2 mins ago` • Mode Pill (`Delivery` / `Pickup` / `Dine-in`).
  * Customer Row: Name + Address/Landmark + **1-Tap Call Button** + **1-Tap Map Pin** (if GPS shared).
  * Items List: `2x Cold Coffee, 1x Veg Sandwich` + Cooking Note (highlighted in yellow).
  * Payment Row: **Total ₹280** + Badge (`COD` in blue, or `UPI QR — Verify App` in amber).
  * Action Row: Status Dropdown (`New` -> `Preparing` -> `Out for Delivery` -> `Delivered` / `Cancelled`).

#### 5. Tab 2: Menu Manager (Unlimited Products)
* **Top Bar:** Search input + Category filter + prominent **`+ Add Product`** button.
* **Product List Row:**
  * Thumbnail (or placeholder icon) + Item Name + Price (`₹129`) + Category tag.
  * **Quick Stock Switch:** `In Stock` / `Out of Stock` toggle (updates live storefront instantly without deleting item).
  * **Action Icons:** `Edit (✏️)` and `Delete (🗑️)` (Delete shows confirmation dialog: *"Delete Cold Coffee? This cannot be undone."*).
* **Add / Edit Product Bottom Sheet:**
  * Item Name *(Required)*
  * Category *(Dropdown of existing categories + "+ Create New Category" inline option)*
  * Price in ₹ *(Required, numeric)*
  * Dietary Type (`Pure Veg` / `Non-Veg`) + `Mark as Bestseller` checkbox
  * Short Description *(Optional, max 100 chars)*
  * Product Image *(Optional upload; auto-compressed to WebP; shows preview + "Remove/Change Photo" button)*
  * Save CTA: **`Save Product`**

#### 6. Tab 3: Store Settings
* Cafe WhatsApp Number (for receiving order slips).
* Upload / Replace UPI QR Code image.
* Delivery Settings (all optional/open by default): Minimum Order Value (`₹0`), Delivery Charge (`₹0`), Free Delivery Above (`₹0`), Delivery Area Note (e.g., *"All over Jhunjhunu"*).
* **`Save Settings`** button with green success toast.

---

## 4. Step-by-Step User Flows (Every Click Mapped)

### Flow 1: Customer Places a Delivery Order (Happy Path)
1. **Entry:** Customer clicks cafe link from Instagram Bio / WhatsApp Status -> Lands on `/`.
2. **Scan:** Sees `🟢 Open Now`, Direct Savings Banner, and `🛵 Delivery` selected.
3. **Discover:** Taps `Pure Veg` toggle -> Taps `Cold Coffee` category pill -> Sees items immediately.
4. **Select:** Taps `+ ADD` on *Classic Cold Coffee (₹99)* -> Button turns into `- 1 +` -> Taps `+` to make it `2`.
5. **Review:** Floating bottom bar appears (`2 Items | ₹198 | View Cart ->`) -> Customer taps `View Cart ->`.
6. **Checkout Sheet Opens:**
   * Reviews items -> Types *"Less ice"* in cooking note.
   * Enters Name (`Rahul`), Phone (`9876543210`), Address (`House 12, Near Mandawa Mod, Jhunjhunu`).
   * Optionally taps `📍 Share GPS Location` -> Browser attaches Google Maps link.
   * Leaves `Cash on Delivery (COD)` selected (or taps `UPI QR` -> scans QR).
7. **Submit:** Taps **`Place Order • ₹198 ->`**.
8. **Confirmation:** Order saves to `/admin` -> Confirmation screen shows `#ORD-104` -> WhatsApp opens with pre-filled order slip -> Customer taps Send (or automated webhook fires) -> **Done in < 45 seconds!**

### Flow 2: Customer Books a Birthday Table / Party
1. Customer taps `Book a Table / Party` (from Hero or Menu Strip).
2. Bottom sheet opens -> Customer selects `Birthday`, picks Date & Time, selects `8 Guests`, adds note *"Need 1kg Chocolate Cake"*.
3. Taps **`Send Inquiry on WhatsApp`** -> Opens owner's WhatsApp with formatted inquiry -> Owner replies directly to confirm.

### Flow 3: Cafe Owner Manages a Live Order & Updates Menu
1. **Alert:** Owner hears WhatsApp notification -> Opens message -> Reads `#ORD-104`, items, address, and payment mode (`COD` or `UPI QR — Verify`).
2. **Verify (if QR):** Owner glances at PhonePe/GPay Business app to confirm ₹198 received.
3. **Track (Optional):** Opens `/admin` -> Sees `#ORD-104` at top of `Orders` tab -> Changes status to `Out for Delivery` -> Delivers order -> Marks `Delivered`.
4. **Menu Update:** Notices *Paneer Sandwich* bread ran out -> Taps `Menu` tab -> Searches `Paneer` -> Flips `In Stock` switch to `OFF` -> Live website immediately marks it `Out of Stock`.
5. **Closing Time:** At 11:00 PM, owner flips top Master Switch to `🔴 Shop Closed` -> Website stops accepting new orders overnight.

---

## 5. Comprehensive Edge Cases & Error Handling Matrix

To ensure neither the customer nor the cafe owner ever gets stuck, every edge case has a defined UX state:

| # | Edge Case / Scenario | Exact UX & System Handling |
| :--- | :--- | :--- |
| **1** | **Shop is Closed (`OFF`) when customer visits** | Menu remains 100% browsable (so customers can plan future visits), but top banner turns red (`Currently Closed — Taking orders again soon`), all `+ ADD` buttons are disabled, and Checkout cannot be submitted. |
| **2** | **Customer has items in Cart & accidentally refreshes page** | Cart state is saved in browser `localStorage`. On reload, items and sticky cart bar remain intact so customer doesn't lose their order. |
| **3** | **Item goes Out of Stock while already in customer's Cart** | On tapping `Place Order`, system checks stock; if an item is now out of stock, a clear alert highlights the item and asks the user to remove it before proceeding. |
| **4** | **Owner adds a product without uploading a photo** | Card renders cleanly with a warm cafe-themed placeholder icon (e.g., coffee cup / fork-knife). Zero broken image icons or layout shifts. |
| **5** | **Customer selects UPI/QR but closes app without paying** | Order is still logged, but both the WhatsApp slip and Admin card display an amber warning badge: **`UPI QR Selected — Verify Payment in UPI App`** so the owner never dispatches unpaid food blindly. |
| **6** | **Customer enters invalid phone number or 1-word address** | Inline red validation errors appear directly below the field (*"Please enter a valid 10-digit mobile number"* / *"Please add house no. or nearby landmark"*). Form smoothly scrolls to the first error. |
| **7** | **Customer denies GPS Location permission** | App gracefully ignores GPS without throwing an error—customer simply types their address/landmark normally and completes the order. |
| **8** | **Search returns zero matching dishes** | Friendly Empty State: *"No dishes found for 'XYZ'"* + **`Clear Search`** button + 3 popular category suggestions (`Cold Coffee`, `Burgers`, `Pizza`). |
| **9** | **Owner uploads a huge 8MB phone camera photo in Admin** | Client-side auto-compression resizes and converts the photo to lightweight WebP (<200KB) before saving, with a subtle `"Optimizing photo..."` spinner. |
| **10** | **Slow 3G/4G network in Tier-2 area** | Skeleton loaders appear while menu loads; `Place Order` button shows a loading spinner and disables double-clicks to prevent duplicate orders. |
| **11** | **Owner forgets Admin PIN** | Login screen displays a subtle note: *"Forgot PIN? Contact developer on WhatsApp"* with a quick reset support link. |