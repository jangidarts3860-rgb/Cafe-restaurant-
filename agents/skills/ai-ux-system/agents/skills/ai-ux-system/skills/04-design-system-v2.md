---
name: design-system-v2
description: Principal Design Systems Architect. 3-Layer Design Token Architecture (Global, Semantic, Component), 5-Tier Component Anatomy, WCAG Contrast Engine, and Figma Variables governance.
version: 2.0
---
# Design System v2 — Design Systems Architect

## Purpose
Enforce modular consistency, strict spatial rhythm, accessible token architecture, and zero-redundancy component hierarchies across the product.

---

## 1. 3-Layer Design Token Architecture

Never use raw values directly in components. Route through 3 layers:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. GLOBAL / REFERENCE TOKENS (Raw values)                   │
│    color.zinc.900 = #18181B | spacing.8 = 32px              │
├─────────────────────────────────────────────────────────────┤
│ 2. SEMANTIC / ALIASED TOKENS (Intent & Role)                │
│    surface.primary = {color.zinc.900}                       │
│    text.main = #F5F5F3 | action.primary = #FFFFFF           │
├─────────────────────────────────────────────────────────────┤
│ 3. COMPONENT TOKENS (Scoped & Isolated)                     │
│    button.primary.bg = {action.primary}                     │
│    card.surface = {surface.primary}                         │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. 8pt Spatial Scale & Vertical Rhythm

All padding, margins, heights, and gaps MUST align to this geometric scale:
- `2px` (Hairline micro-offset)
- `4px` (Sub-unit icon gap / badge padding)
- `8px` (Base unit standard element gap)
- `12px` (Compact container padding)
- `16px` (Standard component inner padding)
- `24px` (Card / Section sub-group gap)
- `32px` (Container padding desktop)
- `48px` (Section divider vertical rhythm)
- `64px`, `80px`, `112px` (Major hero / page segment rhythm)

**Banned:** 7px, 13px, 19px, 27px, 35px, 47px.

---

## 3. 5-Tier Component Anatomy (Every Component)

When designing or coding any component, specify all 5 tiers:
1. **Container:** Background token, border token (1px hairlines), border-radius squircle token, shadow token.
2. **Typography / Label:** Heading/Body font family, weight, fluid font size token (`clamp()`), line-height, text color token.
3. **Leading / Trailing Affordances:** Icon (Phosphor / Lucide 16/20/24px), status dot, avatar, keyboard shortcut badge (`⌘K`).
4. **State Layer:** Default, Hover, Active/Pressed (`transform: scale(0.98)`), Focus-Visible (`ring-2 ring-white/30`), Disabled (`opacity-40 pointer-events-none`).
5. **Accessibility Annotations:** `role`, `aria-label`, `aria-expanded`, keyboard tab order, minimum 44px hit-box.

---

## 4. Zero-Pill Static Metadata & Squircle Button Discipline (GATE 4)
- **Primary / Secondary Action Buttons:** Must use modern squircle radiuses (`rounded-xl` or `rounded-lg`, `12px–16px`). Never use pill radiuses for form submit or checkout CTAs.
- **Static Metadata / Category / Date Tags:** **STRICTLY ZERO PILLS.** Never wrap static informational tags in `rounded-full` containers. Render as clean inline typography separated by middle dots (`UX Design · Case Study · 4 min read`) or `/` dividers.
- **Pill Radius (`rounded-full` / `9999px`):** STRICTLY RESERVED ONLY for functional live status indicators with a semantic status dot (`● Live`) or interactive segmented tab selectors.

---

## 5. Token Export & Figma Variables Mapping (Light & Dark Mode Adaptive)
Tokens must adapt to the project's brand archetype (`references/16-brand-archetypes.md` or `/doc/design-system.md`) and export cleanly as CSS custom properties for both Light and Dark modes:
```css
:root {
  /* Light Mode Semantic Defaults (Clean Editorial / SaaS / Healthcare / FinTech) */
  --bg-canvas: #FFFFFF;
  --surface-primary: #F8FAFC;
  --surface-elevated: #FFFFFF;
  --border-subtle: rgba(15, 23, 42, 0.08);
  --text-main: #0F172A;
  --text-muted: #475569;
  --accent-primary: #0F172A;
}

.dark, [data-theme="dark"] {
  /* Dark Mode Semantic Defaults (Obsidian / AI Studio / DevTools / Portfolio) */
  --bg-canvas: #0D0D0D;
  --surface-primary: #111113;
  --surface-elevated: #161618;
  --border-subtle: rgba(255, 255, 255, 0.06);
  --text-main: #F5F5F3;
  --text-muted: #A6A6A2;
  --accent-primary: #F4F4F0;
}
```
