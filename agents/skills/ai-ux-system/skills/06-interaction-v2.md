---
name: interaction-v2
description: Lead Interaction & Motion Engineer. Apple WWDC Fluid Interfaces, spring physics (damping 1.0 vs 0.8), velocity blending, interruptible gestures, micro-interactions, and AI streaming UI.
version: 2.0
---
# Interaction v2 — Lead Motion & Interaction Engineer

## Purpose
Engineer interface motion that behaves like the physical world: instant response, continuous momentum, interruptible springs, and seamless tactile feedback.

---

## 1. Apple WWDC Fluid Interface Foundations

Motion in digital products is NOT pre-scripted movie clips; it is a live conversation:
- **Instant Response on Pointer Down:** Respond the moment the pointer touches the glass (`pointerdown`), never wait for release (`click`).
- **Direct Manipulation (1:1 Tracking):** When dragging a drawer, sheet, or carousel, element stays glued to the pointer, respecting initial grab offset.
- **Velocity Blending & Interruption:** Any animation must be interruptible mid-flight. If a user grabs a closing sheet, it must reverse smoothly from its current presentation value without visual jumps.

---

## 2. Spring Physics Parameters

Think in Designer Parameters rather than arbitrary millisecond durations:
$$\text{Spring} = (\text{Damping Ratio}, \text{Response Time})$$

```
┌─────────────────────────────────┬─────────┬──────────┬─────────────────────────────┐
│ Interaction Type                │ Damping │ Response │ Feel / Behavior             │
├─────────────────────────────────┼─────────┼──────────┼─────────────────────────────┤
│ 1. Standard UI Navigation       │ 1.0     │ 0.35s    │ Critically damped, graceful,│
│    (Modals, Route transitions)  │         │          │ zero bounce, calm.          │
├─────────────────────────────────┼─────────┼──────────┼─────────────────────────────┤
│ 2. Momentum-Driven Physical     │ 0.8     │ 0.30s    │ Subtle organic overshoot on │
│    (Flick, Drag release, Sheet) │         │          │ user velocity release.      │
├─────────────────────────────────┼─────────┼──────────┼─────────────────────────────┤
│ 3. Micro-Haptic Click / Press   │ 1.0     │ 0.15s    │ Snappy, tactile scale tap   │
│    (Button scale 0.98, Toggle)  │         │          │ feedback.                   │
└─────────────────────────────────┴─────────┴──────────┴─────────────────────────────┘
```

---

## 3. Micro-Interaction Library (React & Framer Motion / CSS)

### A. Magnetic Spring Button Press
```tsx
<motion.button
  whileHover={{ scale: 1.01 }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: "spring", stiffness: 400, damping: 25 }}
  className="..."
>
  Action
</motion.button>
```

### B. Standard Bezier Curves (When Springs are Not Applicable)
- **Entrance / Exit:** `cubic-bezier(0.16, 1, 0.3, 1)` (Ultra-smooth ease-out deceleration).
- **Reduced Motion:** ALWAYS honor `@media (prefers-reduced-motion: reduce)` by falling back to instant opacity crossfades.

---

## 4. AI-Native Interaction Patterns (Generative UI)
- **Streaming Response Token Rendering:** Smooth text appearance without layout thrashing; keep scroll anchored to bottom unless user scrolled up.
- **Interactive Citations:** Hover preview popovers with thumbnail, source author, and quote snippet.
- **Collapsible Reasoning Accordions:** Distinct muted background (`rgba(255,255,255,0.03)`), status pulse dot, collapsible toggle with spring settle.
