---
name: ui-patterns-v2
description: UI Pattern Library. 50+ visual style database, thumb-zone ergonomics, complex data tables, form/state matrices, and responsive viewport systems.
version: 2.0
---
# UI Patterns v2 — Visual Execution Database

## Purpose
Provide precise implementation blueprints for layout systems, component variants, form states, and ergonomic viewport adaptations.

---

## 1. Style Database — Core Visual Personalities

| Style | Canvas | Primary Accent | Radius | Shadow Style | Best For |
|---|---|---|---|---|---|
| **Minimal Premium** | `#0D0D0D` / `#FFFFFF` | `#F4F4F0` / `#18181B` | 12-16px | 1px hairline border + soft ambient | Design Portfolios, Luxury Tech |
| **Dark Dramatic** | `#0A0A0A` | Brand Zinc/Silver | 12-16px | Specular top edge highlight | DevTools, AI Interfaces |
| **Bold Editorial** | `#FAFAFA` | High-contrast Black | 0-4px | Brutalist sharp border, zero shadow | Media, Publications |
| **Warm Humanist** | `#FFFEF7` | Amber `#D97706` | 16-20px | Warm diffused ambient shadow | Health, FinTech, Inclusion |
| **Clean Corporate**| `#F8FAFC` | Deep Blue `#2563EB`| 8-12px | Standard subtle box shadow | Enterprise B2B, Operations |

---

## 2. Thumb-Zone Ergonomic Map (Mobile)

```
┌─────────────────────────────────┐
│        HARD / STRETCH ZONE      │  <-- Header, status, read-only metadata
│  (Avoid critical actions here)  │
├─────────────────────────────────┤
│          NATURAL ZONE           │  <-- Primary content, interactive cards,
│      (Comfortable thumb sweep)  │      scrollable feeds
├─────────────────────────────────┤
│            EASY ZONE            │  <-- Bottom navigation bar, floating CTA,
│       (Primary 1-tap actions)   │      drawer drag handle, sticky conversion
└─────────────────────────────────┘
```

---

## 3. High-Density Data Tables (Enterprise Spec)
- **Cell Padding:** `py-3 px-4` (compact density) vs `py-4 px-6` (relaxed).
- **Zebra Striping vs Borders:** Prefer 1px subtle row dividers (`divide-y divide-white/5`) over loud alternating striping.
- **Header Locking:** `sticky top-0 z-10 backdrop-blur-md bg-canvas/80`.
- **Action Columns:** Always pin right-aligned action buttons to the right edge with a fixed width.

---

## 4. Form Validation & State Matrix
Every form field must implement 5 visual states:
1. **Default:** Subtle border, clear placeholder, floating label.
2. **Active / Focus:** High-contrast focus ring (`ring-2 ring-white/20`), label shrinks to top.
3. **Validating / Debounced Check:** Subtle micro-spinner or checkmark affordance.
4. **Valid / Success:** Gentle green micro-check (`#10B981`), no loud banner.
5. **Invalid / Error:** Soft red border (`#EF4444`), inline error text directly underneath explaining how to fix, preserves user input.

---

## 5. Mobile Responsive & Viewport Guardrails (Zero Overflow)
1. **Container Overflow Shield:** All data tables and wide charts MUST be wrapped in an `overflow-x-auto min-w-0` scroll container.
2. **Flex Child Text Truncation:** Use `min-w-0` on flex items containing text to prevent text overflow from breaking the parent layout.
3. **Viewport Unit Protection:** Use `min-h-dvh` (dynamic viewport height) instead of fixed `100vh` to avoid mobile browser URL bar jank.
4. **Touch Target Size:** All tap targets must enforce `min-h-[44px]` and `min-w-[44px]` for thumb-zone ergonomics.

