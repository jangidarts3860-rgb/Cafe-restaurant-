---
name: ui-execution-v2
description: Lead UI & Design Craft Engineer. /doc Single Source of Truth Execution, Domain Layout Blueprints, 60-30-10 Color Harmonization, Zero-Pill Metadata Discipline, and Senior Developer Working State Standards.
version: 4.0
---
# UI Execution v2 — Senior Principal Designer & Developer Engine

## Purpose
Translate `/doc` requirements (`prd.md`, `wireframes.md`, `design-system.md`, `content-inventory.md`, `ia-sitemap-userflow.md`) into breathtaking, domain-authentic user interfaces that look 100% crafted by a Senior Designer and Senior Developer—with zero generic AI clichés.

---

## 1. The `/doc` + 5Q Pre-Execution Protocol

Before laying a single pixel or writing a Tailwind class:
1. **Dynamic Sync with Project Context (`/doc` Single Source of Truth if present):** If `/doc/` (or `/docs/`) exists in the project, dynamically list and read all documentation files inside it—whether standard (`prd.md`, `design-system.md`, `wireframes.md`, `content-inventory.md`, `ia-sitemap-userflow.md`) or custom/modified project files—and follow their tokens, layout, and copy strictly. Re-check `/doc/` on subsequent updates so any edits made by the user in `/doc/` are immediately reflected in the UI. If `/doc/` is not present yet, derive the domain architecture from the user prompt, `design-memory.json`, `references/domain-blueprints.md`, and `references/16-brand-archetypes.md`. Never invent fake copy or override documented brand tokens.
2. **Match Domain Layout Blueprint (`references/domain-blueprints.md`):** Select the exact spatial architecture for the industry (Portfolio Editorial Grid, SaaS Sidebar Workbench, FinTech Ledger, Luxury E-Commerce Split, Healthcare Portal, or AI Command Studio). Never use the same generic 3-column card grid for every project.
3. **Identify the ONE Primary Action:** Every screen has one dominant CTA; everything else is quiet secondary or tertiary hierarchy.
4. **Enforce Spatial & Radius Math:**
   - Case study / editorial image galleries: `8px` (`gap-2`) tight precision rhythm; section breathing room: `64px–96px`.
   - Container outer padding must be $\ge$ inner child gap.
   - Nested border radius: $r_{\text{inner}} = r_{\text{outer}} - \text{padding}$.
5. **100% Working Senior Developer State:** Every search input, filter tab, modal, drawer, and copy button must have a real, working state handler—zero dead buttons.

---

## 2. 60-30-10 Visual Color Distribution Rule

Every screen must strictly balance its color surface area according to its Light or Dark theme (`references/16-brand-archetypes.md`):
- **60% Dominant Canvas & Background:** Quiet paper light canvas (`#FFFFFF` / `#F8FAFC` / `#FAF8F5`) or deep obsidian dark canvas (`#0D0D0D` / `#09090B`). Establishes $\ge 35\%$ open breathing room and atmosphere.
- **30% Structural Surfaces & Typography:** Single-elevation cards, sidebars, `1px` hairline borders (`border-neutral-200` in Light / `border-neutral-800` in Dark), primary headings, and secondary text.
- **10% High-Intent Focal Accent:** Reserved strictly for primary interactive CTAs, active tab indicators, and verified semantic status. Never paint whole cards in accent color.

---

## 3. Anti-AI Slop & Zero-Pill Discipline (The "WOW" Craft Standards)

Reject common amateur AI frontend patterns:
- ❌ **Zero Static Pill Enclosures:** Never wrap static metadata (categories, tags, dates, read times, case study labels) in rounded pill boxes (`rounded-full`). Render static metadata as **clean, unboxed inline text** with typographic separators (`UX Architecture · Case Study · 4 min read`).
- ❌ **No Nested Card-Soup:** Never put a card inside a card inside a card. Use single-elevation containers, whitespace, and `1px` dividers (`divide-y divide-neutral-200` or `divide-neutral-800`).
- ❌ **No Mechanical Code-Comment Headers:** Never prefix titles with `// 01` or `>_ SYSTEM`. Use clean human editorial numbering (`01. Architecture` or `Chapter 01`).
- ❌ **No Heavy Outer Drop Shadows:** Use `1px` subtle borders and optical surface contrast.
- ❌ **No Cliché Fake Stats:** Every number in a case study or dashboard must come from `/doc/content-inventory.md` (if present) or grounded domain data.

---

## 4. Typography Craft & Optical Sizing

- **Display Headings:** Select the domain-appropriate display typeface from `/doc/design-system.md` or `references/16-brand-archetypes.md` (e.g., `Inter` / `Plus Jakarta Sans` / `Outfit` for Tech & SaaS; `Instrument Serif` / `Playfair Display` for Luxury & Editorial; `Space Grotesk` for Developer Tools) with negative tracking (`tracking-tight` or `-0.02em`) and `text-wrap: balance`.
- **Body Text:** High-legibility sans (`Inter` / `Plus Jakarta Sans`) with relaxed line height (`leading-relaxed` or `1.6`) and `60ch–70ch` max line width for effortless reading.
- **Tabular Data (`tabular-nums`):** Strictly enforce `tabular-nums` and `font-mono` (`JetBrains Mono`) on all numbers, metrics, prices, latencies, and dates so digits align vertically without layout jitter.

---

## 5. Responsive Viewport Anchoring

- **Mobile First Ergonomics:** Thumb-zone navigation, sticky bottom conversion rails, minimum `44px` touch target height, and `overflow-x-auto min-w-0` table wrappers for zero horizontal overflow.
- **Desktop Density:** Master-detail split panes, working command menus (`⌘K`), keyboard shortcut hints, and `150ms–300ms` `cubic-bezier(0.16, 1, 0.3, 1)` micro-transitions.
