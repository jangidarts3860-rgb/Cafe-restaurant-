# Technical Requirements Document (TRD)
**Project:** Local Cafe Direct Ordering & WhatsApp Storefront  
**Document:** `trd.md`  
**Backend Stack:** Supabase (PostgreSQL Database + Storage + Auth/RPC)  
**Frontend Target:** Single-Page Web App (`/` Customer Storefront + `/admin` Owner Panel)  
**Companion Docs:** `cafe_ordering_prd_v2.md`, `app_flow.md`  

---

## 1. System Architecture Overview

To meet the **₹25k–30k budget**, **3–4 day build timeline**, and **₹0/month recurring hosting cost** for a Tier-2 local cafe, the application uses a **Serverless JAMstack + Supabase BaaS (Backend-as-a-Service)** architecture:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Web App / PWA)                         │
│  ┌─────────────────────────────────┐ ┌───────────────────────────────┐  │
│  │  Customer Storefront ( / )      │ │  Owner Admin Panel ( /admin ) │  │
│  │  - Menu Read & Live Search      │ │  - PIN / Auth Gate            │  │
│  │  - LocalStorage Cart            │ │  - Live Orders Queue          │  │
│  │  - Geolocation Pin Capture      │ │  - Unlimited Menu CRUD        │  │
│  │  - WhatsApp Slip Generator      │ │  - Client Image Compression   │  │
│  └───────────────┬─────────────────┘ └──────────────┬────────────────┘  │
└──────────────────┼──────────────────────────────────┼───────────────────┘
                   │ Supabase JS SDK (HTTPS / REST)   │
                   ▼                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          SUPABASE BACKEND                               │
│  ┌─────────────────────────────────┐ ┌───────────────────────────────┐  │
│  │  PostgreSQL Database            │ │  Supabase Storage (Buckets)   │  │
│  │  1. shop_settings (1 row)       │ │  - product-images (Public)    │  │
│  │  2. products (Unlimited rows)   │ │  - store-assets (QR/Ambience) │  │
│  │  3. orders (Transactional log)  │ │                               │  │
│  └─────────────────────────────────┘ └───────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
                   │
                   ▼ (Client-side Deep Link Trigger)
┌─────────────────────────────────────────────────────────────────────────┐
│                    WHATSAPP (wa.me Universal Link)                      │
│  - Opens pre-filled Order Slip / Table Inquiry directly to Owner Phone  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Supabase Database Schema (PostgreSQL)

All tables live in the `public` schema. Use `UUID` or auto-incrementing integers for primary keys, and enforce strict constraints to prevent bad data.

### Table 1: `shop_settings` (Single-Row Configuration)
Stores global storefront state, owner contact details, UPI QR URL, and flexible delivery rules. Only `id = 1` exists.

| Column Name | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `integer` | `PRIMARY KEY CHECK (id = 1)` | `1` | Enforces single-row config table |
| `cafe_name` | `text` | `NOT NULL` | `'Jhunjhunu Cafe'` | Storefront display name |
| `is_open` | `boolean` | `NOT NULL` | `true` | Master Shop Open/Closed switch |
| `whatsapp_number` | `text` | `NOT NULL` | `'919876543210'` | Country code + 10-digit number (no `+`) |
| `call_number` | `text` | `NOT NULL` | `'9876543210'` | Direct `tel:` link number |
| `upi_qr_url` | `text` | `NULLABLE` | `null` | Public URL of uploaded UPI QR image |
| `upi_id` | `text` | `NULLABLE` | `null` | Optional UPI ID text for copy-paste |
| `min_order_amount` | `numeric(10,2)` | `NOT NULL` | `0` | Default `0` (open policy per brief) |
| `delivery_charge` | `numeric(10,2)` | `NOT NULL` | `0` | Default `0` (free delivery) |
| `free_delivery_above`| `numeric(10,2)` | `NOT NULL` | `0` | Threshold if delivery charge is enabled |
| `delivery_area_note` | `text` | `NOT NULL` | `'All over Jhunjhunu'` | Helper text on checkout |
| `cafe_address` | `text` | `NOT NULL` | `'Station Road, Jhunjhunu'` | Footer & Maps address |
| `google_maps_url` | `text` | `NULLABLE` | `null` | Store pin link |
| `opening_hours` | `text` | `NOT NULL` | `'10:00 AM – 11:00 PM'` | Display string |
| `fssai_number` | `text` | `NULLABLE` | `null` | Optional FSSAI license display |
| `admin_pin` | `text` | `NOT NULL` | `'1234'` | Owner PIN for `/admin` access (see Sec 4) |
| `updated_at` | `timestamptz` | `NOT NULL` | `now()` | Auto-updated timestamp |

### Table 2: `products` (Unlimited Catalog)
Supports unlimited menu items, dynamic categories, dietary flags, and instant stock toggles.

| Column Name | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Auto | Unique product ID |
| `name` | `text` | `NOT NULL` | — | Dish name (e.g., `"Classic Cold Coffee"`) |
| `category` | `text` | `NOT NULL` | `'General'` | Dynamic category name (indexed) |
| `price` | `numeric(10,2)` | `NOT NULL CHECK (price >= 0)` | — | Final direct cafe price in INR |
| `description` | `text` | `NULLABLE` | `null` | Short 1–2 line ingredients/description |
| `is_veg` | `boolean` | `NOT NULL` | `true` | `true` = Pure Veg (`🟢`), `false` = Non-Veg (`🔺`) |
| `is_bestseller` | `boolean` | `NOT NULL` | `false` | Shows `★ Bestseller` badge |
| `is_in_stock` | `boolean` | `NOT NULL` | `true` | Quick toggle (`false` = Out of Stock) |
| `image_url` | `text` | `NULLABLE` | `null` | Public Supabase Storage URL (optional) |
| `sort_order` | `integer` | `NOT NULL` | `0` | Optional manual ordering |
| `created_at` | `timestamptz` | `NOT NULL` | `now()` | Creation timestamp |

### Table 3: `orders` (Transactional Order Log)
Stores every submitted order so the `/admin` queue stays synchronized even if a WhatsApp redirect is interrupted.

| Column Name | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Auto | Internal unique ID |
| `order_number` | `serial` | `UNIQUE NOT NULL` | Auto-inc | Human-readable ID (formatted as `#ORD-101`) |
| `order_type` | `text` | `NOT NULL CHECK (order_type IN ('delivery', 'pickup', 'dine_in'))` | `'delivery'` | Fulfillment mode |
| `customer_name` | `text` | `NOT NULL` | — | Guest customer name |
| `customer_phone` | `text` | `NOT NULL` | — | 10-digit mobile number |
| `delivery_address` | `text` | `NULLABLE` | `null` | Required if `order_type = 'delivery'` |
| `gps_maps_link` | `text` | `NULLABLE` | `null` | e.g., `https://maps.google.com/?q=28.12,75.39` |
| `pickup_time` | `text` | `NULLABLE` | `null` | Required if `order_type = 'pickup'` |
| `table_number` | `text` | `NULLABLE` | `null` | Required if `order_type = 'dine_in'` |
| `cooking_note` | `text` | `NULLABLE` | `null` | Special instructions |
| `items` | `jsonb` | `NOT NULL` | `'[]'::jsonb` | Snapshot array of ordered items (see JSON structure below) |
| `subtotal` | `numeric(10,2)` | `NOT NULL` | — | Sum of item prices × quantities |
| `delivery_fee` | `numeric(10,2)` | `NOT NULL` | `0` | Applied delivery charge |
| `total_amount` | `numeric(10,2)` | `NOT NULL` | — | Final payable amount |
| `payment_method` | `text` | `NOT NULL CHECK (payment_method IN ('cod', 'upi_qr'))` | `'cod'` | Selected payment mode |
| `status` | `text` | `NOT NULL CHECK (status IN ('new', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'))` | `'new'` | Order lifecycle status |
| `created_at` | `timestamptz` | `NOT NULL` | `now()` | Order placement timestamp |

#### `orders.items` JSONB Structure
Storing a snapshot of items inside `orders` ensures historical orders never break if the owner later changes a product's price or deletes the product:
```json
[
  {
    "product_id": "d290f1ee-6c54-4b01-90e6-d701748f0851",
    "name": "Classic Cold Coffee",
    "price": 99,
    "qty": 2,
    "is_veg": true
  },
  {
    "product_id": "a1b2c3d4-6c54-4b01-90e6-d701748f0999",
    "name": "Veg Grilled Sandwich",
    "price": 120,
    "qty": 1,
    "is_veg": true
  }
]
```

---

## 3. Supabase SQL Setup Script (Ready to Run)

```sql
-- 1. Create shop_settings table
CREATE TABLE public.shop_settings (
  id integer PRIMARY KEY CHECK (id = 1),
  cafe_name text NOT NULL DEFAULT 'Jhunjhunu Cafe',
  is_open boolean NOT NULL DEFAULT true,
  whatsapp_number text NOT NULL DEFAULT '919876543210',
  call_number text NOT NULL DEFAULT '9876543210',
  upi_qr_url text,
  upi_id text,
  min_order_amount numeric(10,2) NOT NULL DEFAULT 0,
  delivery_charge numeric(10,2) NOT NULL DEFAULT 0,
  free_delivery_above numeric(10,2) NOT NULL DEFAULT 0,
  delivery_area_note text NOT NULL DEFAULT 'All over Jhunjhunu',
  cafe_address text NOT NULL DEFAULT 'Station Road, Jhunjhunu, Rajasthan',
  google_maps_url text,
  opening_hours text NOT NULL DEFAULT '10:00 AM – 11:00 PM',
  fssai_number text,
  admin_pin text NOT NULL DEFAULT '1234',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Seed default settings row
INSERT INTO public.shop_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 2. Create products table
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'General',
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  description text,
  is_veg boolean NOT NULL DEFAULT true,
  is_bestseller boolean NOT NULL DEFAULT false,
  is_in_stock boolean NOT NULL DEFAULT true,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_products_in_stock ON public.products(is_in_stock);

-- 3. Create orders table
CREATE SEQUENCE IF NOT EXISTS order_number_seq START 101;

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number integer UNIQUE NOT NULL DEFAULT nextval('order_number_seq'),
  order_type text NOT NULL CHECK (order_type IN ('delivery', 'pickup', 'dine_in')),
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  delivery_address text,
  gps_maps_link text,
  pickup_time text,
  table_number text,
  cooking_note text,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  subtotal numeric(10,2) NOT NULL,
  delivery_fee numeric(10,2) NOT NULL DEFAULT 0,
  total_amount numeric(10,2) NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('cod', 'upi_qr')),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX idx_orders_status ON public.orders(status);
```

---

## 4. Security & Row-Level Security (RLS) Strategy

Because customers do not log in (Guest Checkout) and the owner uses a simple PIN on mobile, security must be handled cleanly without blocking legitimate operations:

### 4.1 Recommended Security Architecture
1. **Enable RLS on all 3 tables:** `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
2. **Public (`anon` key) Permissions:**
   * `shop_settings`: `SELECT` allowed for everyone (except `admin_pin`—create a safe Postgres View `public_shop_settings` excluding `admin_pin`, or verify PIN via a Postgres `SECURITY DEFINER` RPC function `verify_admin_pin(input_pin text)` so the raw PIN is never exposed in network responses).
   * `products`: `SELECT` allowed for everyone.
   * `orders`: `INSERT` allowed for everyone (with basic length checks); `SELECT` restricted so anonymous users cannot scrape customer phone numbers/addresses.
3. **Admin Write Permissions:**
   * **Option A (Fastest MVP):** Use Supabase Auth (`signInWithPassword` behind a single hidden owner email mapped to their PIN) so authenticated sessions have full `INSERT/UPDATE/DELETE` RLS policies on `products`, `orders`, and `shop_settings`.
   * **Option B (PIN-Verified RPC):** Pass `admin_pin` to Supabase RPC functions (`upsert_product`, `update_order_status`, `update_settings`) which validate `input_pin = shop_settings.admin_pin` server-side before mutating data.

### 4.2 RPC Function for Safe PIN Verification
```sql
CREATE OR REPLACE FUNCTION public.verify_admin_pin(input_pin text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  stored_pin text;
BEGIN
  SELECT admin_pin INTO stored_pin FROM public.shop_settings WHERE id = 1;
  RETURN (stored_pin IS NOT NULL AND stored_pin = input_pin);
END;
$$;
```

---

## 5. Supabase Storage & Client-Side Image Optimization

### 5.1 Storage Buckets
* **Bucket 1: `product-images`** (Public Read) — Stores dish photos uploaded from `/admin`.
* **Bucket 2: `store-assets`** (Public Read) — Stores UPI QR code image, cafe logo, and ambience gallery photos.

### 5.2 Mandatory Client-Side Image Compression Pipeline
Local cafe owners upload 5MB–10MB smartphone photos. Uploading raw files will exhaust Supabase free storage (1GB) and make the storefront sluggish on 4G networks.

* **Before uploading to Supabase Storage**, the frontend must run an HTML5 `<canvas>` compression utility:
  1. Resize max dimension (width or height) to **`800px`** (preserving aspect ratio).
  2. Convert format to **`image/webp`** (fallback `image/jpeg`) at **`0.78` quality**.
  3. Target output file size: **`80 KB – 180 KB`**.
  4. File naming convention: `products/${Date.now()}-${slugifiedName}.webp`.
* **Cleanup Rule:** When an owner edits a product and replaces its image (or deletes the product), trigger `supabase.storage.from('product-images').remove([oldFilePath])` so orphan files don't accumulate.

---

## 6. Core Logic & Integration Specifications

### 6.1 Checkout & WhatsApp Order Slip Generator
When the customer taps **`Place Order`**:
1. **Validate inputs** (Name non-empty, Phone matches `/^[6-9]\d{9}$/`, Address >= 10 chars if Delivery, Table No. non-empty if Dine-in).
2. **Verify live stock & shop status** (`is_open === true` and all cart `product_id`s still have `is_in_stock === true`).
3. **Insert record into `orders`** -> Receive generated `order_number` (e.g., `104`).
4. **Clear `localStorage` cart** and display the **Order Confirmed Modal**.
5. **Construct WhatsApp Universal Link (`https://wa.me/<whatsapp_number>?text=<encoded_message>`):**

#### Exact WhatsApp Message Template
```javascript
function buildWhatsAppOrderUrl(order, shopWhatsappNumber) {
  const modeLabel = {
    delivery: "🛵 Home Delivery",
    pickup: "🛍️ Self-Pickup",
    dine_in: "🍽️ Dine-in (Table Order)"
  }[order.order_type];

  const paymentLabel = order.payment_method === "upi_qr"
    ? "📱 UPI / QR Code (⚠️ Verify Payment in UPI App)"
    : "💵 Cash on Delivery (COD)";

  const itemsText = order.items
    .map((item, idx) => `${idx + 1}. ${item.name} x ${item.qty} = ₹${item.price * item.qty}`)
    .join("\n");

  let locationBlock = "";
  if (order.order_type === "delivery") {
    locationBlock = `*Address:* ${order.delivery_address}\n`;
    if (order.gps_maps_link) {
      locationBlock += `*Google Maps Pin:* ${order.gps_maps_link}\n`;
    }
  } else if (order.order_type === "pickup") {
    locationBlock = `*Pickup Time:* ${order.pickup_time}\n`;
  } else if (order.order_type === "dine_in") {
    locationBlock = `*Table Number:* ${order.table_number}\n`;
  }

  const noteBlock = order.cooking_note ? `*Note:* ${order.cooking_note}\n` : "";

  const message = [
    `*NEW ORDER #ORD-${order.order_number}*`,
    `Mode: ${modeLabel}`,
    `-------------------------`,
    `*Customer:* ${order.customer_name}`,
    `*Phone:* ${order.customer_phone}`,
    locationBlock + noteBlock,
    `*ITEMS:*`,
    itemsText,
    `-------------------------`,
    order.delivery_fee > 0 ? `Delivery Fee: ₹${order.delivery_fee}` : null,
    `*TOTAL BILL: ₹${order.total_amount}*`,
    `*PAYMENT:* ${paymentLabel}`
  ].filter(Boolean).join("\n");

  return `https://wa.me/${shopWhatsappNumber}?text=${encodeURIComponent(message)}`;
}
```

### 6.2 Browser Geolocation Pin Capture (`📍 Share GPS Location`)
* Uses `navigator.geolocation.getCurrentPosition(success, error, { enableHighAccuracy: true, timeout: 8000 })`.
* On `success`: Formats `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}` and stores it in checkout state with a green badge: `✓ GPS Location Attached`.
* On `error` (permission denied or timeout): Shows non-blocking helper text *"Couldn't fetch GPS—please type your nearby landmark above"* and lets the user proceed normally.

### 6.3 Admin Real-Time / Polling Updates
* In `/admin` -> `Orders` tab:
  * Subscribe to Supabase Realtime (`postgres_changes` on `INSERT` for `public.orders`) **AND** set a 30-second fallback polling interval so new orders appear automatically without manual page refreshes, accompanied by a subtle notification chime (optional toggle).

---

## 7. Performance, Caching & Reliability Targets

* **Initial Storefront Load:** Fetch `shop_settings` and `products` in parallel (`Promise.all`) on initial mount.
* **Image Loading:** Apply `loading="lazy"` and `decoding="async"` on all menu item thumbnails below the fold.
* **Cart Persistence:** Sync cart state to `localStorage` under key `cafe_cart_v1` (storing `product_id`, `name`, `price`, `qty`, `is_veg`). On app load, reconcile cart items against live `products` data (auto-removing or flagging any item marked `is_in_stock = false`).
* **Double-Submit Prevention:** Disable `Place Order` button immediately on click with `isSubmitting` state lock until Supabase insert resolves or errors.

---

## 8. Environment Variables Required

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```
*(Note: Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code.)*