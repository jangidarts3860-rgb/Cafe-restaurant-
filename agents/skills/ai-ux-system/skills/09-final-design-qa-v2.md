---
name: final-design-qa-v2
description: Lead Design QA Engineer. 10 Pre-Delivery Quality Gates, WCAG 2.2 AA Contrast & Focus checks, automated token verification, touch target auditing, and delivery freeze gates.
version: 2.0
---
# Final Design QA v2 — Lead Design Quality Assurance

## Purpose
The absolute pre-delivery freeze gate. Ensures that zero visual bugs, broken links, accessibility violations, or token deviations ship to production.

---

## 1. The 10 Mandatory Quality Gates

Every screen and feature must pass all 10 gates before handoff:

| Gate | Category | Verification Criteria | Pass Rule |
|---|---|---|---|
| **1. Capability** | Engineering | Can the backend realistically do what UI promises? | Verified with `server.ts` or API contract |
| **2. Trust & Legal** | Truthfulness | Zero fake stats, simulated reviews, or unverified claims. | 100% verified copy |
| **3. Consistency** | Tokens | Names, prices, dates, statuses, and colors match system tokens. | `verify-tokens.cjs` clean |
| **4. Flow & Dead-Ends**| UX State | Every modal has close; back button preserves state; zero dead-ends. | 5 Universal States accounted for |
| **5. Contrast (A11y)** | WCAG 2.2 AA | Text contrast $\ge 4.5:1$ (normal), $\ge 3:1$ (large text/icons). | No low-contrast grey on grey |
| **6. Touch Targets** | Ergonomics | Clickable areas $\ge 44 \times 44\text{px}$ (56px for emerging mobile). | No tiny icon tap targets |
| **7. Keyboard & Focus**| Accessibility | Visible `focus-visible` rings on all inputs/buttons; full tab navigation. | Tab/Shift+Tab works |
| **8. Anti-AI Slop** | Visual Craft | Zero purple glow, zero nested card soup, Zero-Pill static metadata, `tabular-nums`. | Clean specular surfaces |
| **9. Responsive** | Viewport | No horizontal scrollbars on 320px–1440px; proper flex/grid wrapping. | Clean mobile & desktop |
| **10. Terminal Build** | Code Health | TypeScript compiles with zero errors; bundle builds cleanly. | `compile_applet` succeeds |

---

## 2. Automated Terminal Quality Command
Run before declaring completion:
```bash
npm run lint:ux
```
- **Severity Critical (e.g. Touch target <44px, missing `alt`, or hardcoded hex color):** BLOCK HANDOFF. Run with `--fix` or refactor to semantic tokens immediately.
- **Severity High (e.g. Non-standard arbitrary padding or z-index):** Refactor to nearest 8pt grid token.

---

## 3. Delivery Sign-Off Template
Every completed delivery must conclude with:
```
QA SIGN-OFF SUMMARY:
- Screens Verified: [List]
- WCAG 2.2 AA Contrast: PASSED (All text >= 4.5:1)
- Touch Targets: PASSED (Minimum 44px enforced)
- Token Linter: PASSED (0 critical violations)
- TypeScript Compilation: PASSED (Clean build)
```

---

## 4. Automated 100-Point Heuristic UX Scoring Rubric (v4.0)

Every screen is rated across 5 core 20-point dimensions:

1. **Accessibility & WCAG 2.2 (20 pts):** Touch targets $\ge 44\text{px}$, contrast $\ge 4.5:1$, visible focus rings, `alt` text on images.
2. **Design Token Discipline (20 pts):** 8px spatial grid, zero hardcoded hex colors, zero arbitrary Tailwind classes.
3. **Responsive Viewport Shield (20 pts):** Zero horizontal scrollbars on 320px screens, `overflow-x-auto` table wrappers, dynamic `min-h-dvh`.
4. **Motion & Interaction Physics (20 pts):** Spring physics transitions `cubic-bezier(0.16, 1, 0.3, 1)`, active press scaling `active:scale-[0.98]`.
5. **Microcopy Clarity (20 pts):** 3-part error formulas (`[What] + [Why] + [How to fix]`), actionable empty states, clear button outcome labels.

**Minimum Handoff Threshold:** **`95 / 100`**. Any score below 95 triggers automatic auto-fixer (`verify-tokens.cjs --fix`) or manual refactoring before code delivery.

