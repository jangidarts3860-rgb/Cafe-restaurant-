# Master UX Audit & 5-Gate Quality Checklist

> **Purpose:** Pre-delivery diagnostic checklist used by `03-ux-audit-v2`, `09-final-design-qa-v2`, `13-ai-design-critic-v2`, and `16-don-norman-design-roaster`. Every screen must pass all 5 Gates before handoff.

---

## Gate 1: First Principles & Root Problem Verification
- [ ] **PRD Alignment:** Screen directly solves the user friction and business metric defined in `/doc/prd.md`.
- [ ] **Happy-Path Tap Minimization:** Core user task completes in the minimum possible steps ($\le 3$ taps/clicks from entry).
- [ ] **Zero Invented Features:** No unrequested AI chatbots, fake analytics widgets, or unverified trust claims.

## Gate 2: Information Architecture, Failure Flows & Microcopy
- [ ] **Navigation Depth:** Sitemap and screen hierarchy respect `/doc/ia-sitemap-userflow.md` ($\le 3$ levels deep).
- [ ] **3-Part Error Recovery:** All error states explain `[1. What happened] + [2. Why] + [3. How to fix]` with a working retry/recovery button.
- [ ] **Form Input Preservation:** Validation errors never wipe data the user has already typed.
- [ ] **Actionable Empty States:** Zero-data views clearly state what lives here and provide 1 immediate primary CTA.

## Gate 3: Structural Layout, Real Content & Visual Hierarchy
- [ ] **Industry Blueprint Match:** Layout follows the domain signature in `references/domain-blueprints.md` (Portfolio Editorial Grid, SaaS Workbench, FinTech Ledger, or E-Commerce Storefront) rather than a generic 3-column template.
- [ ] **100% Real Content:** Zero `"Lorem ipsum"`, `"John Doe"`, `"Acme Corp"`, or placeholder stats; synced with `/doc/content-inventory.md`.
- [ ] **Single Primary CTA:** Exactly 1 high-contrast primary action per viewport state (Von Restorff Effect).
- [ ] **Zero-Pill Static Metadata:** Category, date, role, and read-time tags are rendered as unboxed inline typography (`UX Design · Case Study · 4 min read`), never wrapped in static pill containers.

## Gate 4: Apple HIG / Google Material Craft & Accessibility (WCAG 2.2 AA)
- [ ] **8px Spatial Rhythm:** All padding, gaps, and margins use the 4px/8px geometric scale (`8px` gallery gap, container padding $\ge$ inner grid gap).
- [ ] **Single-Elevation Rule:** Zero card-inside-card nesting with borders/shadows on both layers; inner groups use whitespace or `1px` dividers.
- [ ] **Nested Radius Math:** Inner elements inside padded containers satisfy $r_{\text{inner}} = \max(0, r_{\text{outer}} - \text{padding})$.
- [ ] **Tabular Numerals:** All numbers, prices, timestamps, and metrics enforce `tabular-nums`.
- [ ] **5 Interactive Component States:** Buttons and inputs implement *Default, Hover, Active/Pressed (`scale-[0.98]`), Focus-Visible, and Disabled/Loading*.
- [ ] **Touch Targets & Contrast:** Interactive targets $\ge 44 \times 44\text{px}$ (`min-h-[44px]`), normal text contrast $\ge 4.5:1$, large text $\ge 3:1$.

## Gate 5: The 5 Universal Screen States & Automated Linter Pass
- [ ] **State 1 — Default / Active Data State:** Full-fidelity layout with working search, filter, or tab handlers.
- [ ] **State 2 — Empty State:** First-time or zero-result guidance with primary creation/reset action.
- [ ] **State 3 — Loading State:** Layout-matched `Skeleton.tsx` shimmer (`Zero CLS`), no full-page blocking spinner.
- [ ] **State 4 — Error / Offline Recovery State:** Inline or banner recovery with state preservation.
- [ ] **State 5 — Partial / Extreme Data State:** Long strings truncate cleanly (`min-w-0 truncate`), wide tables wrap in `overflow-x-auto`, dynamic `min-h-dvh` prevents mobile overflow.
- [ ] **Automated Linter Clean:** `node agents/skills/ai-ux-system/scripts/verify-tokens.cjs ./src` passes with 0 critical issues.
