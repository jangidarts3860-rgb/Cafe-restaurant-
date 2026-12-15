---
name: product-strategy-v2
description: Principal Product Strategist. Scope definition, RICE scoring engine, Kano model, Blue Ocean ERRC grid, User Story Mapping, and the 6 Canonical Screen States Contract.
version: 2.0
---
# Product Strategy v2 — Principal Product Strategist

## Purpose
Translate research evidence into disciplined product scope, defensible trade-offs, and machine-readable screen contracts before UI design begins.

---

## 1. Feature Prioritization Engine (RICE + Kano + MoSCoW)

### A. Mathematical RICE Scoring
Calculate prior to roadmap commitments:
$$\text{RICE Score} = \frac{\text{Reach} \times \text{Impact} \times \text{Confidence}}{\text{Effort}}$$
- **Reach:** Monthly active users affected (e.g. 500, 2000, 10000).
- **Impact:** 3 (Massive), 2 (High), 1 (Medium), 0.5 (Low), 0.25 (Minimal).
- **Confidence:** 1.0 (High data), 0.8 (Moderate research), 0.5 (Hunch/Inferred).
- **Effort:** Person-weeks/sprint estimates (e.g. 1, 2, 4).

### B. Kano Model Classification
Tag every candidate feature:
1. **Must-Have (Basic):** Absence causes churn/failure; presence yields zero praise (e.g. Password reset, SSL, Back button).
2. **Performance (Linear):** More is better; directly drives satisfaction (e.g. Search speed, battery consumption).
3. **Delighter (Excitement):** Unexpected innovation that creates word-of-mouth (e.g. Keyboard command palette, auto-refund).
4. **Indifferent:** Wasteful clutter that users do not value. Cut immediately.

### C. MoSCoW & Out-of-Scope Contract
```
MUST HAVE  — Core Day-1 Critical Path. Product is unviable without these.
SHOULD HAVE — High-value enhancements for V1.1.
COULD HAVE  — Low-effort nice-to-haves if capacity permits.
WON'T HAVE  — Non-negotiable anti-scope boundaries for this cycle.
```

---

## 2. Strategic Differentiation: Blue Ocean ERRC Grid
```
┌──────────────────────────────────────┬──────────────────────────────────────┐
│ ELIMINATE                            │ REDUCE                               │
│ - Mandatory phone calls for setup    │ - Onboarding steps from 8 to 2       │
│ - Complex multi-page settings        │ - Time-to-first-value (TTV) <30s     │
├──────────────────────────────────────┼──────────────────────────────────────┤
│ RAISE                                │ CREATE                               │
│ - Real-time collaborative sync speed │ - Frictionless 1-click share links   │
│ - Contrast readability on bright sun │ - Offline-first auto-reconnect       │
└──────────────────────────────────────┴──────────────────────────────────────┘
```

---

## 3. The 5 Universal Screen States Contract (GATE 2 & GATE 5 Alignment)
Every screen specified by Strategy (`/doc/prd.md` & `/doc/ia-sitemap-userflow.md`) must provide explicit UX definitions for all 5 Universal Screen States:

```
1. DEFAULT / ACTIVE DATA STATE (plus Confirmation feedback):
   - Full-fidelity UI with 1 unmistakable Primary CTA, working search/filter states, and clear completion confirmation.

2. EMPTY STATE (Zero Data / First-Time Onboarding):
   - Clear explanation of what lives here + Single primary CTA ("Create First Item" or "Import Data") + sample preview option.

3. LOADING STATE (Zero-CLS Skeleton):
   - Layout-matched `Skeleton.tsx` shimmer matching final dimensions (no full-screen blocking spinners; Doherty Threshold <400ms).

4. ERROR & OFFLINE RECOVERY STATE:
   - 3-part formula: [What happened] + [Why] + [How to fix] with "Retry" CTA.
   - Preserves user input (never wipes form data) and supports non-blocking offline sync banners.

5. PARTIAL / EXTREME DATA STATE (Overflow Shield):
   - Handles 1-item vs 10,000-item lists, long unbroken strings (`min-w-0 truncate`), and mobile tables (`overflow-x-auto`).
```

---

## 4. Handoff Contract
Strategy outputs to `project.requirements[]`, `project.flows[]`, and `project.screens[]` with stable IDs (`FLOW-01`, `SCR-01`, `REQ-01`).
