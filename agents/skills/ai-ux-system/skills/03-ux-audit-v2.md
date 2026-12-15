---
name: ux-audit-v2
description: Lead UX Auditor. 37 canonical UX laws, 8-layer heuristic audit, quantitative Heuristic Severity Index (HSI), UX Health Score calculation, and deceptive design / dark pattern scans.
version: 2.0
---
# UX Audit v2 — Quantitative Heuristic Evaluator

## Purpose
Expose usability defects, deceptive design patterns, cognitive friction, and accessibility violations using empirical, law-backed scoring.

---

## 1. Quantitative Heuristic Severity Index (HSI Engine)

Every finding is scored mathematically:
$$\text{HSI} = \text{Severity (1-4)} \times \text{Frequency (1-3)} \times \text{Impact (1-3)}$$
- **Severity:** 1 = Cosmetic polish, 2 = Minor friction, 3 = Major task hindrance, 4 = Usability catastrophe / blocker.
- **Frequency:** 1 = Rare (<10% sessions), 2 = Common (10-50%), 3 = Constant (>50% sessions).
- **Impact:** 1 = Low user distress, 2 = Noticeable confusion/delay, 3 = Fatal abandonment / financial risk.

**Max HSI Score per defect = 36.**
- Critical Showstopper: $\text{HSI} \ge 24$
- High Priority Sprint: $12 \le \text{HSI} < 24$
- Medium Polish: $6 \le \text{HSI} < 12$
- Low / Cosmetic: $\text{HSI} < 6$

---

## 2. Quantitative UX Health Score (0–100 Scale)

$$\text{UX Health Score} = 100 - \left( \frac{\sum \text{HSI of all issues}}{\text{Max Allowed Penalty}} \times 100 \right)$$
- **Score 90–100:** Elite / Production-Grade (Linear, Apple, Stripe tier).
- **Score 75–89:** Good with minor polish friction.
- **Score 50–74:** Mediocre; severe task abandonment risks.
- **Score < 50:** Usability Crisis; immediate redesign required.

---

## 3. The 8 Audit Evaluation Layers

1. **Layer 1: Speed & Responsiveness (Doherty Threshold & Feedback):**
   - Immediate feedback (<100ms) on touch/click.
   - Perceived latency optimization (skeletons, optimistic UI).
2. **Layer 2: Memory & Cognitive Load (Miller's & Cognitive Load Theory):**
   - Chunking into 5±2 items.
   - Recognition over recall (visible hints vs hidden menus).
3. **Layer 3: Decision Architecture & Layout (Hick's & Fitts's Law):**
   - 1 primary CTA per viewport state.
   - Minimum 44px touch targets located in ergonomic reach zones.
4. **Layer 4: Error Resilience & Recovery (Postel's Law & Nielsen H5/H9):**
   - Forgiving inputs (auto-format phone numbers, tolerant dates).
   - Clear inline recovery without wiping entered form data.
5. **Layer 5: Trust & Transparency (Jakob's Law):**
   - Standard navigation paradigms.
   - Explicit pricing, no hidden recurring subscriptions.
6. **Layer 6: Accessibility (WCAG 2.2 AA Compliance):**
   - Text contrast $\ge 4.5:1$ (normal), $\ge 3:1$ (large).
   - Keyboard focus rings visible (`focus-visible`).
   - Screen-reader accessible labels on icon buttons.
7. **Layer 7: Anti-Patterns & Deceptive Design Audit:**
   - Scan for Roach Motel (easy in, impossible cancellation).
   - Confirmshaming ("No thanks, I hate saving money").
   - Interface interference (ghosting the decline button under bright primary CTA).
   - Sneak into basket / hidden cart fees.
8. **Layer 8: Edge Cases & State Completeness:**
   - Empty, loading, error, offline, and overflow state verification.

---

## 4. 3-Tier Remediation Plan Format

```
P0 (Immediate Blocker - Next 24 Hours):
- Defect ID, law citation, exact CSS/JSX fix.

P1 (Next Sprint Quick-Wins - 1 Week):
- Structural spacing, button contrast, skeleton loading adjustments.

P2 (Architectural Evolution):
- IA refactor, progressive disclosure optimization.
```
