# Design System & UI/UX Specification (`doc/design.md`)

**Product:** The Brew & Bite Cafe, Jhunjhunu — Direct Ordering & WhatsApp Storefront + Owner Admin Panel  
**Document Version:** 1.0 (Phase 1 Client Approval & Full MVP Single Source of Truth)  
**Framework:** `ai-ux-system` 5-Gate Principal Product Design System  
**Brand Pattern Pairing:** **Airbnb** (Customer Hospitality Storefront `/`) + **Stripe** (Guest Checkout & Owner Admin `/admin`)  
**Companion Docs:** `doc/cafe_ordering_prd_v2.md` · `doc/app_flow.md` · `doc/trd.md` · `doc/implementation.md`

---

## 1. Design Philosophy & Dual Brand Pattern Architecture

A local Tier-2 cafe ordering app serves **two completely different mental modes**:
1. **Appetizing Discovery (`/`)**: A college student or family in Jhunjhunu browsing cold coffee, burgers, momos, and celebration cakes on a 4G smartphone—needing warmth, mouth-watering visual clarity, and 1-tap adding.
2. **High-Trust Transaction & Operations (Checkout Drawer & `/admin`)**: A guest entering their phone/address and choosing COD or UPI QR in under 45 seconds, and a busy shopkeeper updating order statuses and stock with one thumb at the counter.

To master both modes without feeling either too clinical or too loose, this system synthesizes **at most two** benchmark brand patterns from `agents/skills/ai-ux-system/references/brand-patterns/`:

| Pattern Role | Source Brand Pattern | Exact Patterns Adopted | Explicitly NOT Copied (Guardrails) |
| :--- | :--- | :--- | :--- |
| **Primary: Storefront (`/`)** | **Airbnb** (`airbnb.md`) | Photography-first dish cards; singular high-intent CTA accent discipline; warm near-black ink (`#2C1E16`) instead of harsh `#000000`; cozy negative heading tracking (`-0.02em`); bold heading weights (`600–700`, never thin `300`); horizontal scrollable category bar; circular `50%` utility icons; **3-layer natural warm lift shadows**. | Do NOT copy `#FF385C` Rausch Red; do NOT rely on fragile user photos without warm illustrated fallbacks; do NOT copy 61 desktop breakpoints. |
| **Secondary: Checkout & Admin (`/admin`)** | **Stripe** (`stripe.md`) | Crisp `1px` surface-layered cards without drop-shadow clutter in dense order lists; `tabular-nums` + monospace precision for `₹` totals, `#ORD-104` IDs, phone numbers, and PIN digits; snappy `100ms–150ms` focus/state feedback; inline field-level error validation; strict semantic status colors only. | Do NOT copy Stripe's `#635BFF → #0066FF` purple-blue gradient; do NOT use cold `#0B0F19` navy; do NOT use a tight 4px developer grid on the consumer storefront. |

### Core Design Principles (First Principles Lock)
- **45-Second Sub-Thumb Checkout:** Every primary control (`+ ADD`, `View Cart`, `Place Order`, Admin stock switch) sits in natural thumb reach with a minimum **44×44px** (`48px` primary CTA) touch hitbox.
- **Zero-Pill Static Metadata:** Static informational labels (`★ Bestseller`, `Pure Veg`, `2 mins ago`, category item counts) are rendered as clean, unboxed inline typography separated by `·` middle dots—never stacked pill badge sandwiches.
- **Triple-Channel Accessibility:** No status (Open/Closed, Veg/Non-Veg, UPI Verify, Validation Error) is ever communicated by color alone—always **Color + Distinct Icon + Explicit Text Label**.
- **White-Label Ready:** Neutral warm artisanal craft framing lets the client swap in their final cafe logo and name in Phase 2 without redesigning a single component.

---

## 2. 3-Layer Color System (Warm Artisanal Cafe)

### Color Distribution Discipline
- **Customer Storefront (`/` — 60-30-10 Rule):**
  - **60% Dominant Warm Canvas:** Warm Cream (`#FAF7F2`) — reduces daytime glare on budget Android screens while making food photography pop.
  - **30% Structural Surfaces & Ink:** Crisp White elevated cards (`#FFFFFF`), Warm Oat controls (`#F2ECE3`), Deep Espresso ink (`#2C1E16`), and Roasted Umber secondary copy (`#6B574B`).
  - **10% Singular Brand Accent:** Terracotta Orange (`#E05A2B`) — concentrated strictly at primary conversion anchors (`+ ADD`, `View Cart`, `Place Order`, active tab underline).
- **Owner Admin Console (`/admin` — 80-15-5 Rule):**
  - **80% Calm Structure:** Warm Alabaster canvas (`#FAF7F2`), Crisp White flat cards (`#FFFFFF`), subtle `1px` warm espresso dividers.
  - **15% Interactive Controls:** Deep Espresso (`#2C1E16`) and Terracotta (`#E05A2B`) buttons, switches, and focus rings.
  - **5% Semantic Operations Status:** Basil Green (`Open / Delivered`), Saffron Amber (`Preparing / UPI Verify`), Chili Crimson (`Closed / Cancelled`), Slate Blue (`COD / Out for Delivery`).

---

### Layer 1: Primitive Color Tokens (Raw Scale)

#### Terracotta Orange (Primary Brand Accent — Clamped 72–78% Saturation)
| Token | Hex | Optical Role |
| :--- | :--- | :--- |
| `--color-terracotta-50` | `#FDF3EF` | Subtle active card tint, hover fill |
| `--color-terracotta-100` | `#FAE2D8` | Offer highlight surface, stepper soft tint |
| `--color-terracotta-200` | `#F4C1AE` | Subtle accent border |
| `--color-terracotta-300` | `#EC9B7E` | Decorative warm divider / dark hover tint |
| `--color-terracotta-400` | `#F07447` | **Dark Mode Primary Action** |
| `--color-terracotta-500` | `#E05A2B` | **Light Mode Base Primary CTA** |
| `--color-terracotta-600` | `#C84B20` | Primary CTA Hover (Light) |
| `--color-terracotta-700` | `#A93D18` | Primary CTA Pressed / Active Text on Light |
| `--color-terracotta-800` | `#863114` | High-contrast accent text on Cream |
| `--color-terracotta-900` | `#63240F` | Deepest warm terracotta |

#### Warm Espresso Neutral Scale (2–4% Warm Brand Hue Infused — Zero Sterile Greys)
| Token | Hex | Optical Role |
| :--- | :--- | :--- |
| `--color-espresso-0` | `#FFFFFF` | Pure crisp card surface (Light) / inverse text |
| `--color-espresso-50` | `#FAF7F2` | **Warm Cream Page Canvas (Light)** |
| `--color-espresso-100` | `#F2ECE3` | Warm Oat recessed surface, segmented track, icon buttons |
| `--color-espresso-200` | `#E5DDD2` | Hairline dividers, card borders, skeleton shimmer |
| `--color-espresso-300` | `#CFC3B5` | Input borders, disabled states |
| `--color-espresso-400` | `#9E8E81` | Placeholder text, inactive icons |
| `--color-espresso-500` | `#6B574B` | **Secondary / Description Text (Light)** |
| `--color-espresso-600` | `#4D3B31` | Focused neutral text, strong captions |
| `--color-espresso-700` | `#3B2B22` | Elevated surface (Dark Mode) |
| `--color-espresso-800` | `#2C1E16` | **Primary Espresso Ink (Light) / Secondary CTA Fill** |
| `--color-espresso-900` | `#1D1714` | **Dark Mode Card Surface** |
| `--color-espresso-950` | `#14100E` | **Dark Mode Deep Roast Canvas** |

#### Semantic & FSSAI Feedback Primitives
| Family | 50 (Soft Surface Light) | 500/700 (Primary Icon/Text) | Dark Surface Tint | Dark Text/Icon | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Basil Success / Pure Veg** | `#DCFCE7` | `#15803D` | `#143322` | `#4ADE80` | `Open Now`, FSSAI Veg symbol, `Order Confirmed`, `GPS Attached` |
| **Saffron Warning / UPI** | `#FEF3C7` | `#B45309` | `#3B280D` | `#FBBF24` | `★ Bestseller`, `UPI QR — Verify App`, `Preparing` status |
| **Chili Error / Non-Veg** | `#FEE2E2` | `#B91C1C` | `#3F1515` | `#F87171` | `Currently Closed`, FSSAI Non-Veg symbol, validation errors, `Cancelled` |
| **Indigo Info / COD** | `#DBEAFE` | `#1D4ED8` | `#172554` | `#60A5FA` | `Cash on Delivery (COD)`, `Out for Delivery` status |
| **WhatsApp Brand Action** | `#E7F8EE` | `#15803D` | `#112E1F` | `#25D366` | WhatsApp Order Slip & Party Inquiry CTAs |

---

### Layer 2: Semantic Tokens (Light-First Cafe + Dark Roast Map)

| Semantic Token | Light Mode (Default `/`) | Dark Mode (Evening `/admin` / `.dark`) | Purpose |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FAF7F2` | `#14100E` | Main page & app shell background |
| `--bg-backdrop-desktop` | `#EFE9DF` | `#0C0908` | Subtle desk surround outside 480px centered mobile frame |
| `--surface-card` | `#FFFFFF` | `#1D1714` | Menu cards, checkout drawer, admin cards |
| `--surface-subtle` | `#F2ECE3` | `#28201B` | Segmented switcher track, search bar fill, circular icon buttons |
| `--surface-hover` | `#ECE4D9` | `#332923` | Row/button hover fill |
| `--surface-overlay` | `rgba(44, 30, 22, 0.56)` | `rgba(0, 0, 0, 0.72)` | Bottom sheet & modal scrim backdrop |
| `--border-hairline` | `rgba(44, 30, 22, 0.09)` | `rgba(245, 239, 232, 0.10)` | Subtle horizontal dividers & admin card borders |
| `--border-default` | `#D9CFC2` | `#3E322B` | Form inputs, secondary buttons |
| `--border-focus` | `#E05A2B` | `#F07447` | Keyboard `focus-visible` ring & active input border |
| `--text-primary` | `#2C1E16` | `#F5EFE8` | Headlines, dish titles, prices, primary labels |
| `--text-secondary` | `#6B574B` | `#B8A99E` | Descriptions, addresses, helper text |
| `--text-muted` | `#877367` | `#8F8075` | Placeholders, disabled text, timestamps |
| `--text-on-accent` | `#FFFFFF` | `#FFFFFF` | Text on Terracotta / Espresso CTA buttons |
| `--action-primary` | `#E05A2B` | `#F07447` | Primary conversion CTAs (`+ ADD`, `Place Order`) |
| `--action-primary-hover` | `#C84B20` | `#E05A2B` | Primary CTA hover |
| `--action-primary-pressed` | `#A93D18` | `#C84B20` | Primary CTA pressed |
| `--action-dark` | `#2C1E16` | `#F5EFE8` | High-contrast Espresso button (Floating Cart Bar, Unlock Admin) |
| `--action-dark-text` | `#FAF7F2` | `#14100E` | Text inside Espresso dark action surface |

### WCAG 2.2 AA Contrast Verification Matrix

| Foreground | Background | Ratio | Standard | Status |
| :--- | :--- | :--- | :--- | :--- |
| `#2C1E16` (Espresso Primary) | `#FAF7F2` (Warm Cream) | **14.8 : 1** | AAA ($\ge 7:1$) | PASS |
| `#2C1E16` (Espresso Primary) | `#FFFFFF` (White Card) | **15.8 : 1** | AAA ($\ge 7:1$) | PASS |
| `#6B574B` (Roasted Umber) | `#FFFFFF` (White Card) | **6.9 : 1** | AA ($\ge 4.5:1$) | PASS |
| `#6B574B` (Roasted Umber) | `#FAF7F2` (Warm Cream) | **6.4 : 1** | AA ($\ge 4.5:1$) | PASS |
| `#FFFFFF` (White Text) | `#C84B20` (Terracotta Hover / Text-Safe CTA) | **4.65 : 1** | AA ($\ge 4.5:1$) | PASS |
| `#FFFFFF` (Bold 15px+ CTA) | `#E05A2B` (Terracotta Primary) | **3.65 : 1** (Large/Bold UI) | AA Large ($\ge 3:1$) — pair with `font-semibold 15px+` or `#C84B20` for small 12px buttons | PASS (Calibrated) |
| `#15803D` (Basil Green) | `#DCFCE7` (Soft Green Tint) | **4.8 : 1** | AA ($\ge 4.5:1$) | PASS |
| `#B45309` (Saffron Amber) | `#FEF3C7` (Soft Amber Tint) | **4.7 : 1** | AA ($\ge 4.5:1$) | PASS |
| `#B91C1C` (Chili Crimson) | `#FEE2E2` (Soft Red Tint) | **5.5 : 1** | AA ($\ge 4.5:1$) | PASS |
| `#F5EFE8` (Dark Primary Text) | `#1D1714` (Dark Card) | **15.2 : 1** | AAA ($\ge 7:1$) | PASS |

> **Optical Contrast Guardrail:** For small text labels (`12px–13px`) placed directly on Terracotta buttons (like the compact `+ ADD` button or small pill tabs), use `--color-terracotta-600` (`#C84B20`, `4.65:1` contrast with white) or `#FAF7F2` background with `#A93D18` bold text (`6.8:1` contrast) to guarantee strict WCAG 2.2 AA readability in bright Jhunjhunu sunlight.

---

## 3. Typography System

### Font Stack (The 2+1+Regional Rule)
1. **Display / Brand (`--font-display`):** `'Fraunces', Georgia, serif`
   - *Character:* Warm artisanal serif with soft optical curves that evokes freshly roasted coffee and bakery craft.
   - *Airbnb Weight Guardrail:* **Only weights `600` (SemiBold) and `700` (Bold)**—never thin `300/400` display headings. Apply `text-wrap: balance` to prevent single-word headline orphans.
2. **Body / UI (`--font-body`):** `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`
   - *Character:* Crisp geometric humanist sans-serif built for high-speed scanning of Indian dish names, descriptions, and buttons on 360px screens.
   - *Active Weights:* `400` (Regular body), `500` (Medium UI labels), `600` (SemiBold dish titles/tabs), `700` (Bold CTAs).
3. **Numeric & Technical (`--font-mono`):** `'JetBrains Mono', ui-monospace, monospace`
   - *Stripe Trust Guardrail:* Always enable `font-variant-numeric: tabular-nums` on every `₹` price, quantity counter, subtotal, `#ORD-104` badge, phone number, and PIN digit so numbers never jitter when incrementing quantities.
4. **Regional Hindi / Devanagari Fallback (`--font-hindi`):** `'Noto Sans Devanagari', sans-serif`
   - *Line-Height Guardrail:* Minimum `1.6` line-height whenever Hindi/Devanagari copy is displayed so upper/lower matras never clip.

### Google Fonts Import Contract
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=JetBrains+Mono:wght@500;600&family=Noto+Sans+Devanagari:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
```

### Type Scale & Optical Mechanics (Minor Third Mobile / Major Third Display)

| Role | Token | Font | Size | Weight | Line Height | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Headline** | `--type-hero` | `Fraunces` | `28px` (`1.75rem`) | `700` | `1.15` | `-0.025em` | Hero direct-savings statement, Order Confirmed title |
| **Brand Wordmark** | `--type-brand` | `Fraunces` | `18px` (`1.125rem`) | `700` | `1.20` | `-0.02em` | Sticky top header cafe name |
| **Section Heading** | `--type-h2` | `Fraunces` | `20px` (`1.25rem`) | `700` | `1.25` | `-0.015em` | Menu category titles (`Cold Coffee`, `Burgers`), Sheet titles |
| **Dish / Card Title** | `--type-h3` | `Plus Jakarta Sans` | `16px` (`1rem`) | `600` | `1.30` | `-0.01em` | Menu item name, Admin order customer name |
| **Price Primary** | `--type-price` | `Plus Jakarta Sans` (`tabular-nums`) | `15px` (`0.9375rem`) | `700` | `1.25` | `-0.01em` | Dish `₹129` price, Cart bar total |
| **Body Default** | `--type-body` | `Plus Jakarta Sans` | `14px` (`0.875rem`) | `400` | `1.50` | `0` | Dish 2-line description, modal explanations, reviews |
| **UI Control / Button** | `--type-label` | `Plus Jakarta Sans` | `14px` (`0.875rem`) | `600` | `1.20` | `0` | Primary buttons, category filter tabs, form labels |
| **Metadata / Kicker** | `--type-meta` | `Plus Jakarta Sans` | `12px` (`0.75rem`) | `500` | `1.40` | `0.01em` | Unboxed metadata (`★ Bestseller · Pure Veg`, timestamps) |
| **Mono ID / Bill** | `--type-mono` | `JetBrains Mono` (`tabular-nums`) | `13px` (`0.8125rem`) | `600` | `1.35` | `0` | `#ORD-104`, `+91 98765 43210`, itemized WhatsApp slip |

---

## 4. Spacing, Responsive Frame & 8pt Spatial Math

### Strict 8pt Spatial Scale (Zero Odd Numbers)
| Token | Value | Rem | Usage |
| :--- | :--- | :--- | :--- |
| `--space-1` | `4px` | `0.25rem` | Micro gap between FSSAI icon & `★ Bestseller` kicker |
| `--space-2` | `8px` | `0.5rem` | Tight list gaps, icon-to-label gap inside buttons |
| `--space-3` | `12px` | `0.75rem` | Compact card inner gaps, form field label-to-input rhythm |
| `--space-4` | `16px` | `1rem` | **Standard mobile horizontal page padding (`px-4`) & menu card padding (`p-4`)** |
| `--space-5` | `20px` | `1.25rem` | Checkout bottom sheet horizontal padding (`px-5`) |
| `--space-6` | `24px` | `1.5rem` | Vertical gap between menu sections & form groups |
| `--space-8` | `32px` | `2rem` | Major section breaks (Menu → Party Strip → Ambience → Footer) |
| `--space-12` | `48px` | `3rem` | Primary button height (`h-12`) & bottom scroll clearance |

**Spatial Law:** Outer container padding MUST always be $\ge$ inner gap between child items (e.g., a card with `p-4` (`16px`) uses `gap-3` (`12px`) or `gap-2` (`8px`) internally).

### Full-Width Responsive Editorial + App-Like Shell
- **Mobile (`320px–1023px`):** Sleek single-column app-like layout (`w-full min-h-dvh bg-[#FAF7F2]`) with glassmorphic sticky header (`backdrop-blur-md`), `16px` (`px-4`) horizontal gutters, and floating bottom cart bar triggering the slide-up Checkout Drawer.
- **Desktop (`1024px+`):** Full-width editorial Hero, 3-Highlight Trust Strip, Ambience Gallery, Reviews, and Dark Espresso (`#1E1611`) Footer anchored in a `max-w-7xl` container, paired with a **2-Column Split (65% Left / 35% Right)** in the Menu & Ordering section—Left (65%) for sticky filters, Bestsellers Highlight Row, and All Menu Cards; Right (35%) for a persistent Sticky Live Cart & Quick Checkout sidebar.
- **Refined Boutique Accent Sync:** Primary ink & dark footer `#1E1611`, subtle card hairline border `#EFECE6`, burnt terracotta primary CTA `#D9531E` (hover `#BE4516`, pressed `#9F3911`).
- **Sticky Surface Budget (15% Mobile Viewport Cap):**
  - Top Sticky Header: `56px` height.
  - Sticky Search + Filter Bar stays compact when scrolling deep into the menu, keeping total fixed vertical chrome well under **15%** of a mobile viewport even when the floating `56px` Cart Bar is active.

---

## 5. Shadows, Elevation & Border Radius System

### Hybrid Elevation Model (Airbnb Storefront + Stripe Operations)
| Token | CSS Value (Light Mode) | CSS Value (Dark Mode) | Usage |
| :--- | :--- | :--- | :--- |
| `--shadow-none` | `none` | `none` | Recessed tracks, inline inputs, Stripe-style Admin rows (use `1px` border instead) |
| `--shadow-xs` | `0 1px 2px rgba(44, 30, 22, 0.05)` | `0 1px 2px rgba(0, 0, 0, 0.35)` | Subtle sticky header bottom shadow on scroll, `+ ADD` button resting lift |
| `--shadow-card` *(Airbnb 3-Layer Warm Lift)* | `0 0 0 1px rgba(44, 30, 22, 0.04), 0 2px 6px rgba(44, 30, 22, 0.05), 0 4px 10px rgba(44, 30, 22, 0.07)` | `0 0 0 1px rgba(245, 239, 232, 0.08), 0 4px 12px rgba(0, 0, 0, 0.45)` | Customer Storefront Menu Cards, Offer Cards, Review Cards |
| `--shadow-card-hover` | `0 0 0 1px rgba(44, 30, 22, 0.07), 0 6px 16px rgba(44, 30, 22, 0.10)` | `0 0 0 1px rgba(245, 239, 232, 0.14), 0 8px 20px rgba(0, 0, 0, 0.55)` | Interactive card hover lift on desktop |
| `--shadow-float` | `0 8px 24px rgba(44, 30, 22, 0.18), 0 2px 6px rgba(44, 30, 22, 0.08)` | `0 10px 28px rgba(0, 0, 0, 0.65)` | Floating Bottom Cart Bar, Quick-Jump Menu FAB |
| `--shadow-sheet` | `0 -8px 32px rgba(44, 30, 22, 0.16)` | `0 -8px 32px rgba(0, 0, 0, 0.70)` | Slide-up Checkout Drawer, Party Inquiry Sheet, Admin Add/Edit Sheet |

**Single-Elevation Rule:** Never nest a shadowed or bordered card inside another bordered card. Separate inner blocks (like Bill Subtotal lines or UPI instructions) with `1px` hairlines (`border-b border-[rgba(44,30,22,0.08)]`) or subtle `--surface-subtle` (`#F2ECE3`) surface shifts.

### Border Radius Scale & Nested Math ($r_{\text{inner}} = r_{\text{outer}} - \text{padding}$)
| Token | Value | Tailwind | Usage |
| :--- | :--- | :--- | :--- |
| `--radius-xs` | `4px` | `rounded` | FSSAI Veg/Non-Veg square border icon |
| `--radius-sm` | `8px` | `rounded-lg` | Compact `+ ADD` / Stepper button, Admin status dropdowns |
| `--radius-md` | `12px` | `rounded-xl` | **Primary CTAs, Inputs, 1:1 Food Photos (`96×96px`), Admin Cards** |
| `--radius-lg` | `16px` | `rounded-2xl` | Floating Cart Bar, Offer Banner, Party Strip, UPI QR Container |
| `--radius-card` | `20px` | `rounded-[20px]` | **Airbnb-Style Customer Menu Cards & Review Cards** |
| `--radius-sheet` | `24px` | `rounded-t-3xl` | Slide-up Bottom Sheets & Modals |
| `--radius-full` | `9999px` | `rounded-full` | STRICTLY for Circular Call/Share icon buttons, Live Status dot, Toggle thumbs, Interactive Category tabs |

### Z-Index Scale (Safe Layers Only)
- `z-0`: Base menu feed
- `z-10`: Overlapping `+ ADD` stepper anchored on food thumbnail
- `z-20`: Sticky Header & Sticky Filter Bar
- `z-30`: Floating Cart Bar & Menu Quick-Jump FAB
- `z-40`: Bottom Sheet & Modal Backdrop + Drawer
- `z-50`: Toast Notifications & Order Confirmation Overlay

---

## 6. Component Specifications (5-Tier Anatomy & 8-State Matrix)

Every interactive component enforces: **1. Container** · **2. Typography** · **3. Affordances** · **4. State Layer** · **5. Accessibility (`aria-*`, `44–48px` touch target, `focus-visible`)**.

### 6.1 Universal Button System (Squircle `12px` Radius)
| Variant | Fill | Text | Border | Height | Active Press |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary CTA** | `#E05A2B` (Hover `#C84B20`, Pressed `#A93D18`) | `#FFFFFF` (`15px` SemiBold) | None | `48px` (`h-12`) | `scale-[0.97]` |
| **Espresso High-Contrast** | `#2C1E16` (Hover `#3B2B22`) | `#FAF7F2` (`14px` SemiBold) | None | `48px` (`h-12`) | `scale-[0.97]` |
| **Secondary Outline** | `#FFFFFF` (Hover `#F2ECE3`) | `#2C1E16` (`14px` SemiBold) | `1px solid #D9CFC2` | `44px` (`h-11`) | `scale-[0.98]` |
| **Ghost / Inline Action** | `transparent` (Hover `#F2ECE3`) | `#A93D18` (`14px` SemiBold) | None | `44px` min hitbox | `scale-[0.98]` |
| **Circular Icon (Airbnb)** | `#F2ECE3` (Hover `#E5DDD2`) | `#2C1E16` (`18px` Lucide) | None | `40px` visual (`44px` hit) | `scale-[0.94]` |

- **Focus State (All):** `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]`.
- **Loading State:** Preserves button width; replaces label with 16px spinning ring + contextual copy (`Placing Order...`) and disables double-clicks.
- **Disabled State:** `opacity-45 cursor-not-allowed pointer-events-none`.

---

### 6.2 Top Sticky Storefront Header (`56px`)
- **Container:** `sticky top-0 z-20 h-14 px-4 bg-[#FAF7F2]/92 backdrop-blur-md border-b border-[rgba(44,30,22,0.08)]`.
- **Left Zone:** Single-line `Fraunces` `18px` Bold `"The Brew & Bite Cafe"` + subtle inline unboxed location/status subline:
  - When Open: `● Open Now` (`#15803D` dot + `#15803D` `12px` SemiBold text, no noisy pulsing animation) `· Jhunjhunu` (`#6B574B`).
  - When Closed: `● Closed` (`#B91C1C` dot + text) `· Opens 10 AM`.
- **Right Zone:** Max 2 circular `40px` (`44px` hit) action buttons: **Call (`tel:`)** and **Share** (`navigator.share` / copy link with toast confirmation).

---

### 6.3 Direct-Savings Offer Strip & Order Type Switcher
- **Direct-Savings Banner:** Compact single-elevation warm espresso card (`bg-[#2C1E16] text-[#FAF7F2] rounded-2xl p-4`) with warm terracotta kicker (`Direct Cafe Prices · 0% App Commission`), crisp single headline (`Order Direct & Save 25%`), and supporting line (`No App Fees · Free Delivery above ₹299`) + secondary `Book Table / Party` inline trigger.
- **3-Way Order Type Segmented Switcher:**
  - Track: `bg-[#F2ECE3] p-1 rounded-xl grid grid-cols-3 gap-1`.
  - Active Tab: `bg-[#FFFFFF] text-[#2C1E16] font-semibold shadow-xs rounded-[10px] h-10` (nested radius math: `12px - 4px = 8–10px`).
  - Inactive Tab: `text-[#6B574B] font-medium hover:text-[#2C1E16] h-10`.
  - Options: `Delivery` · `Self-Pickup` · `Dine-in` (with a quiet 1-line helper beneath updating dynamically per mode).

---

### 6.4 Sticky Search Bar, Pure Veg Switch & Category Bar
- **Search Input (Stripe Clarity):** `h-11 rounded-xl bg-[#FFFFFF] border border-[#D9CFC2] pl-10 pr-10 text-sm text-[#2C1E16] placeholder:text-[#877367] focus-within:border-[#E05A2B] focus-within:ring-2 focus-within:ring-[#E05A2B]/15`. Leading `Search` icon, trailing `X` clear button when query non-empty.
- **Pure Veg Only Toggle:** Crisp accessible `<button role="switch" aria-checked={pureVeg}>` paired with the official FSSAI green square symbol + `"Pure Veg"` (`13px` SemiBold). Track `44×24px`, turns `#15803D` when active with smooth `150ms` thumb translation.
- **Horizontal Category Tabs (Airbnb Pattern):** Single-line `whitespace-nowrap shrink-0` buttons (`All`, `Bestsellers`, `Cold Coffee`, `Shakes`, `Burgers`, `Pizza`, `Momos`, `Sandwiches`, `Snacks`, `Combos`, `Cakes`) with horizontal touch scrolling (`scrollbar-none`).
  - Active tab: `bg-[#2C1E16] text-[#FAF7F2]` (`rounded-full px-3.5 py-2 text-[13px] font-semibold`).
  - Inactive tab: `bg-[#FFFFFF] text-[#6B574B] border border-[rgba(44,30,22,0.10)] hover:border-[#2C1E16]/30`.

---

### 6.5 Horizontal Menu Item Card (Airbnb Photography + Zomato/Swiggy Familiarity)
- **Container:** `bg-[#FFFFFF] rounded-[20px] p-4 shadow-[var(--shadow-card)] flex items-start justify-between gap-4 transition-shadow duration-150`.
- **Left Content Column (`flex-1 min-w-0`):**
  1. **Indicator Row (Zero-Pill):** Official FSSAI Veg (`16×16px` `#15803D` square with centered circle) or Non-Veg (`#B91C1C` square with centered triangle) + optional unboxed inline kicker `· ★ Bestseller` in `#B45309` `12px` SemiBold.
  2. **Dish Title:** `Plus Jakarta Sans` `16px` SemiBold `#2C1E16` (`mt-1.5 leading-snug`).
  3. **Price:** `15px` Bold `#2C1E16` `tabular-nums` (`mt-1`, e.g., `₹129`).
  4. **Description:** `13px` Regular `#6B574B` `line-clamp-2 leading-relaxed mt-1.5`.
- **Right Media + Action Column (`w-[104px] shrink-0 flex flex-col items-center`):**
  - **1:1 Square Food Photo (`96×96px`, `rounded-xl`, `overflow-hidden`, `bg-[#F2ECE3]`):**
    - `object-cover w-full h-full`, `loading="lazy"`, descriptive `alt`, `referrerPolicy="no-referrer"`.
    - **Missing/Error Fallback:** Warm oat gradient surface (`#F2ECE3 → #E8DFD3`) with crisp terracotta/espresso category line icon (`Coffee`, `UtensilsCrossed`, `Pizza`, `Cake`) and subtle item initial—zero broken image icons.
  - **Overlapping Action Control (`-mt-4 z-10 w-[88px]`):**
    - **Default (`qty === 0`):** Crisp white button with Terracotta border & text (`bg-[#FFFFFF] border border-[#E05A2B] text-[#C84B20] font-bold text-[13px] h-9 rounded-lg shadow-xs hover:bg-[#FDF3EF] active:scale-[0.96]`) reading **`+ ADD`**.
    - **Active (`qty >= 1`):** Morphs smoothly (`150ms`) into solid Terracotta stepper (`bg-[#C84B20] text-[#FFFFFF] h-9 rounded-lg flex items-center justify-between px-1 shadow-xs`) with `-`, bold `tabular-nums` count, and `+` buttons (each with generous tap padding).
    - **Out of Stock (`!isInStock`):** Thumbnail gets `grayscale opacity-55`; button renders non-interactive `bg-[#F2ECE3] text-[#6B574B] border border-[#D9CFC2] text-[11px] font-semibold h-9 rounded-lg` reading **`Out of Stock`**.
    - **Shop Closed (`!isShopOpen`):** Button renders disabled `bg-[#F2ECE3] text-[#877367] text-[12px] font-semibold h-9 rounded-lg` reading **`Closed`**.

---

### 6.6 Floating Bottom Cart Bar & Slide-Up Checkout Drawer (Stripe Precision)
- **Floating Bottom Cart Bar (visible when `cartCount > 0`):**
  - Anchored `fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[448px] z-30`.
  - Surface: `bg-[#2C1E16] text-[#FAF7F2] rounded-2xl px-4 h-14 shadow-[var(--shadow-float)] flex items-center justify-between`.
  - Left: `2 Items` (`12px` `#CFC3B5`) + **`₹280`** (`16px` Bold `tabular-nums` `#FFFFFF`).
  - Right: `View Cart →` inside a crisp Terracotta accent chip (`bg-[#E05A2B] text-[#FFFFFF] px-3.5 py-2 rounded-xl text-sm font-semibold`).
- **Checkout Bottom Sheet (`rounded-t-3xl bg-[#FAF7F2] max-h-[90dvh] flex flex-col`):**
  - Top grab handle (`w-10 h-1 rounded-full bg-[#CFC3B5] mx-auto my-3`) + sticky header (`Your Order` + `×` close button with `44px` hit target).
  - **Scrollable Body (`px-5 space-y-5`):**
    1. *Cart Items List:* Flat `#FFFFFF` card (`rounded-2xl border border-[rgba(44,30,22,0.09)] divide-y`) with compact `- 1 +` steppers + optional cooking note input.
    2. *Fulfillment Mode Summary:* Inline 3-way switcher (`Delivery | Self-Pickup | Dine-in`) synced with storefront.
    3. *3-Field Guest Form (Stripe Validation):*
       - Persistent external labels (`13px` SemiBold `#2C1E16`), `48px` input height, `inputmode="tel"` for 10-digit Indian mobile (`+91` fixed prefix).
       - Dynamic 3rd field: Address & Landmark + **`📍 Use Current GPS Pin`** button (attaches simulated Jhunjhunu Maps link with Basil Green `✓ GPS Pin Attached` confirmation) for Delivery; Pickup Time selector (`15 mins | 30 mins | 45 mins`) for Pickup; Table Number (`T-01` to `T-12`) for Dine-in.
       - Validation errors appear directly below each invalid field with alert icon + crimson `#B91C1C` text (never color-only).
    4. *Payment Selector:* Radio cards with `1px` border (turns `2px solid #E05A2B` + `#FDF3EF` tint when selected):
       - **Cash on Delivery (COD)** (Default; updates label to `Pay at Counter` for Pickup/Dine-in).
       - **Pay via UPI / QR Code:** Expanding smoothly reveals the Cafe UPI QR Card (`200×200px` crisp SVG QR graphic + copyable UPI ID `brewandbite.jjn@upi` + Saffron Amber callout: *"Verify Payment: Scan & pay via GPay/PhonePe/Paytm, then confirm below. Cafe verifies receipt before dispatch."* + `"I Have Paid"` checkbox/confirmation toggle).
    5. *Bill Summary (Tabular Alignment):* Item Total, Delivery Charge (`FREE` in `#15803D`), Grand Total (`18px` Bold `tabular-nums`).
  - **Sticky Sheet Footer:** Full-width `48px` Primary Terracotta CTA: **`Place Order · ₹280 →`**.

---

### 6.7 Order Confirmed (`#ORD-104`) & WhatsApp Order Slip Preview
- **Header:** Basil Green check circle (`48px`), `Fraunces` `24px` Bold `"Order Confirmed!"`, mono Order ID `#ORD-104`, and clear reassurance copy (*"Your order is logged with The Brew & Bite Cafe. Send the slip below on WhatsApp for instant kitchen prep."*).
- **Formatted WhatsApp Order Slip Card:** Authentic warm WhatsApp-tinted receipt box (`bg-[#F0F7F1] border border-[#15803D]/20 rounded-2xl p-4 font-mono text-[12.5px] leading-relaxed text-[#2C1E16] whitespace-pre-wrap`) displaying the exact structured slip from `trd.md` (Order ID, Mode, Customer Name, Phone, Address + GPS Pin, Itemized List, Total Bill, and Payment Mode with `⚠️ Verify Payment in UPI App` flag when UPI selected).
- **Dual Actions:** Primary **`Copy WhatsApp Slip`** (copies with instant `"Copied to Clipboard"` confirmation) + Secondary **`Open in WhatsApp`** (`wa.me` share action) + quiet **`Back to Menu`** link.

---

### 6.8 Owner Admin Console (`/admin` — Stripe Surface-Layered Precision)
- **PIN Access Gate:** Centered single card (`max-w-[360px]`), Cafe wordmark, 4-box mono PIN display (`inputmode="numeric"`, demo hint `Demo PIN: 1234`), tactile keypad/input, and Espresso **`Unlock Admin`** CTA.
- **Persistent Admin Top Bar (`56px`):** `"Owner Admin"` title + prominent **Master Shop Toggle** (`● Shop Open` in `#15803D` / `● Shop Closed` in `#B91C1C`) that live-updates `/` and immediately locks customer `+ ADD` buttons when OFF.
- **Thumb-Friendly Bottom Navigation (Fixed `64px`):**
  - `Live Orders` (with Crimson numeric badge for `New` orders)
  - `Menu Manager` (with total dish count)
  - `Back to Store` (quick demo preview return)
- **Live Orders Cards (Stripe Flat Surface):** `bg-[#FFFFFF] rounded-xl border border-[rgba(44,30,22,0.10)] p-4` (zero heavy drop shadows):
  - Header row: Mono `#ORD-104` · relative time (`2 mins ago`) · fulfillment mode text.
  - Customer block: Name, address/table, **1-Tap Call** link, GPS map indicator.
  - Itemized summary + highlighted yellow cooking note if present.
  - Footer row: Bold `tabular-nums` Total + Payment tag (`COD` in Slate Blue or `UPI QR — Verify` in Saffron Amber) + **Status Dropdown** (`New` → `Preparing` → `Out for Delivery` → `Delivered` → `Cancelled`).
- **Menu Manager Rows:** Search bar + **`+ Add New Item`** primary CTA + compact list rows (`64px–72px`) showing `48×48px` thumbnail, dish title, category · price (`tabular-nums`), accessible **In Stock / Out of Stock** switch, and Edit/Delete actions.
- **Add / Edit Dish Bottom Sheet:** Dish Name, Category (select existing or create new), `₹` Price (`inputmode="decimal"`), Veg / Non-Veg toggle, Bestseller toggle, 1-line description, and Image Upload with live preview (FileReader / ObjectURL in Phase 1, WebP compressor ready for Phase 2).

---

## 7. Motion Choreography & Micro-Interaction Budgets

| Interaction | Duration | Easing | Animated Properties (Compositor Only) |
| :--- | :--- | :--- | :--- |
| Button hover / color shift | `120ms` | `ease-out` | `background-color`, `border-color` |
| Button / Stepper tactile press | `100ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | `transform: scale(0.97)` |
| `+ ADD` → `- 1 +` stepper morph | `160ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | `transform`, `opacity` |
| Floating Cart Bar entrance/exit | `220ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | `transform: translateY()`, `opacity` |
| Bottom Sheet slide-up | `260ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | `transform: translateY()`, `opacity` |
| UPI QR accordion expand | `200ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | `opacity`, `transform` |
| Toast snackbar | `200ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | `transform: translateY()`, `opacity` |

**Reduced Motion Rule:** Respect `@media (prefers-reduced-motion: reduce)` by collapsing transitions to `0.01ms` opacity fades with zero spring/slide motion.

---

## 8. UX Writing, Indian Tier-2 Patterns & 5 Universal Screen States

### Copy & Microcopy Rules
- **Action-Specific CTAs:** Always `[Verb] + [Outcome / Value]` — e.g., `"Place Order · ₹280"`, `"Send Inquiry on WhatsApp"`, `"Unlock Admin"`, `"Add New Dish"`. Never vague `"Submit"`, `"OK"`, or `"Click Here"`.
- **Indian Currency & Mobile Format:** Always format INR using `en-IN` (`₹1,299`), validate 10-digit Indian mobile numbers starting with `6–9` (`/^[6-9]\d{9}$/`), and display dates in `DD/MM/YYYY`.
- **Banned AI Clichés:** Strictly zero `"Lorem ipsum"`, `"Seamless experience"`, `"Elevate your digital..."`, or fake telemetry stats.

### The 5 Universal Screen States
1. **Default / Populated:** Pre-seeded with 14 authentic Jhunjhunu cafe items across `Cold Coffee`, `Shakes`, `Burgers`, `Pizza`, `Momos`, `Sandwiches`, `Snacks`, `Combos`, and `Cakes` (with 1–2 items initially marked `Out of Stock` to showcase availability handling).
2. **Loading (Zero-CLS Skeletons):** Warm oat shimmer skeletons (`bg-[#EFE8DE]`) matching the exact horizontal 65/35 geometry of Menu Cards and Order Cards.
3. **Empty State (4-Part Formula — Icon + Clear Headline + Helpful Reason + Recovery CTA):**
   - *Empty Search:* `"No dishes match 'XYZ'"` + `"Try another keyword or switch off Pure Veg filter."` + **`Clear Search`** CTA + quick category chips (`Cold Coffee`, `Burgers`, `Pizza`).
   - *Empty Admin Filter:* `"No orders in 'Preparing'"` + `"Switch to All Orders to view recent cafe activity."` + **`View All Orders`** CTA.
4. **Error State (3-Part Formula — What Happened + Why + How to Fix):**
   - *Invalid Phone:* `"Enter a valid 10-digit mobile number"` (e.g., `"Starts with 6–9 so the delivery staff can reach you."`).
   - *Wrong Admin PIN:* `"Incorrect Admin PIN"` (`"Use the 4-digit owner PIN (Demo: 1234) to unlock controls."`).
   - *Shop Closed Attempt:* Persistent crimson banner at top (`"Currently Closed — Online ordering is paused by the cafe. You can still browse the menu."`).
5. **Extreme / Edge Data State:** Long dish titles (`min-w-0` + `line-clamp-2`), missing uploaded dish photo (warm illustrated category fallback), item toggled Out of Stock while already in cart (flagged clearly in Checkout before submitting), and rapid double-taps on `Place Order` blocked via submitting lock.

---

## 9. Developer Export — CSS Custom Properties & Tailwind v4 `@theme`

Copy directly into `src/index.css` so zero components hardcode raw hex values:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --font-display: "Fraunces", Georgia, serif;
  --font-sans: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  --font-hindi: "Noto Sans Devanagari", sans-serif;

  --color-cream: #FAF7F2;
  --color-oat: #F2ECE3;
  --color-espresso: #2C1E16;
  --color-umber: #6B574B;
  --color-terracotta: #E05A2B;
  --color-terracotta-hover: #C84B20;
  --color-terracotta-pressed: #A93D18;
  --color-basil: #15803D;
  --color-saffron: #B45309;
  --color-chili: #B91C1C;
}

:root {
  /* Layer 2: Semantic Surface Tokens (Light-First Cafe) */
  --bg-canvas: #FAF7F2;
  --bg-backdrop-desktop: #EFE9DF;
  --surface-card: #FFFFFF;
  --surface-subtle: #F2ECE3;
  --surface-hover: #ECE4D9;
  --surface-overlay: rgba(44, 30, 22, 0.56);

  /* Layer 2: Semantic Ink Tokens */
  --text-primary: #2C1E16;
  --text-secondary: #6B574B;
  --text-muted: #877367;
  --text-on-accent: #FFFFFF;

  /* Layer 2: Semantic Action & Border Tokens */
  --action-primary: #E05A2B;
  --action-primary-hover: #C84B20;
  --action-primary-pressed: #A93D18;
  --action-dark: #2C1E16;
  --border-hairline: rgba(44, 30, 22, 0.09);
  --border-default: #D9CFC2;
  --border-focus: #E05A2B;

  /* Layer 2: Semantic Status Tokens */
  --status-success: #15803D;
  --status-success-bg: #DCFCE7;
  --status-warning: #B45309;
  --status-warning-bg: #FEF3C7;
  --status-error: #B91C1C;
  --status-error-bg: #FEE2E2;
  --status-info: #1D4ED8;
  --status-info-bg: #DBEAFE;

  /* Layer 2: Warm Airbnb 3-Layer Shadows */
  --shadow-xs: 0 1px 2px rgba(44, 30, 22, 0.05);
  --shadow-card: 0 0 0 1px rgba(44, 30, 22, 0.04), 0 2px 6px rgba(44, 30, 22, 0.05), 0 4px 10px rgba(44, 30, 22, 0.07);
  --shadow-card-hover: 0 0 0 1px rgba(44, 30, 22, 0.07), 0 6px 16px rgba(44, 30, 22, 0.10);
  --shadow-float: 0 8px 24px rgba(44, 30, 22, 0.18), 0 2px 6px rgba(44, 30, 22, 0.08);
  --shadow-sheet: 0 -8px 32px rgba(44, 30, 22, 0.16);

  /* Motion */
  --ease-snappy: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-fast: 140ms;
  --duration-normal: 220ms;
  --duration-sheet: 260ms;
}

.dark, [data-theme="dark"] {
  --bg-canvas: #14100E;
  --bg-backdrop-desktop: #0C0908;
  --surface-card: #1D1714;
  --surface-subtle: #28201B;
  --surface-hover: #332923;
  --surface-overlay: rgba(0, 0, 0, 0.72);

  --text-primary: #F5EFE8;
  --text-secondary: #B8A99E;
  --text-muted: #8F8075;
  --text-on-accent: #FFFFFF;

  --action-primary: #F07447;
  --action-primary-hover: #E05A2B;
  --action-primary-pressed: #C84B20;
  --action-dark: #F5EFE8;
  --border-hairline: rgba(245, 239, 232, 0.10);
  --border-default: #3E322B;
  --border-focus: #F07447;

  --status-success: #4ADE80;
  --status-success-bg: #143322;
  --status-warning: #FBBF24;
  --status-warning-bg: #3B280D;
  --status-error: #F87171;
  --status-error-bg: #3F1515;
  --status-info: #60A5FA;
  --status-info-bg: #172554;

  --shadow-card: 0 0 0 1px rgba(245, 239, 232, 0.08), 0 4px 12px rgba(0, 0, 0, 0.45);
  --shadow-float: 0 10px 28px rgba(0, 0, 0, 0.65);
  --shadow-sheet: 0 -8px 32px rgba(0, 0, 0, 0.70);
}
```

---

## 10. 5-Gate Pre-Ship Design QA Checklist (Don Norman & WCAG 2.2 AA)

- [ ] **Gate 1 (First Principles):** Customer can discover, add, and place an order in $\le 45$ seconds with zero login/OTP wall.
- [ ] **Gate 2 (IA & Edge Flows):** Delivery, Self-Pickup, and Dine-in dynamically adjust form fields; Shop Closed and Out-of-Stock states block ordering gracefully.
- [ ] **Gate 3 (Brand & Token Lock):** 100% of colors route through `doc/design.md` & `design-memory.json`; `Fraunces` + `Plus Jakarta Sans` + `JetBrains Mono` (`tabular-nums`) active; Airbnb 3-layer shadows on Storefront cards and Stripe flat `1px` layering on Admin cards.
- [ ] **Gate 4 (Zero-Pill & Accessibility):** Zero stacked pill sandwiches on static metadata; all interactive hitboxes $\ge 44\text{px}$ (`48px` primary CTAs); WCAG 2.2 AA contrast verified; triple-channel FSSAI & status indicators; `15%` mobile sticky cap respected.
- [ ] **Gate 5 (Automated Verification):** `npm run lint:ux`, `npm run eval:ux`, `tsc --noEmit`, and `vite build` all pass with zero critical issues.
