---
name: technical-feasibility-v2
description: Principal Design Technologist & Systems Engineer. Component DOM anatomy, design token CSS/JSON mapping, typed API contracts, server.ts endpoints, and engineering handoff specs.
version: 2.0
---
# Technical Feasibility v2 — Principal Design Technologist

## Purpose
Bridge design and engineering with airtight developer handoff specs, typed API schemas, DOM performance optimization, and token export pipelines.

---

## 1. Component Anatomy & Engineering Spec Schema

For every production component, provide exact implementation details:
```
COMPONENT: [e.g., GlobalCommandPalette]
LOCATION: src/components/common/CommandPalette.tsx

ANATOMY SPEC:
├── Modal Overlay (fixed inset-0, z-50, bg-black/60, backdrop-blur-sm)
├── Dialog Container (w-full max-w-xl, bg-neutral-900, border border-white/5, rounded-2xl)
├── Search Input Bar (h-14, px-4, text-base, autoFocus, placeholder)
├── Results List (max-h-96, overflow-y-auto, divide-y divide-white/5)
│   ├── Group Header (px-4 py-2, text-xs uppercase tracking-wider text-muted)
│   └── Result Item (h-12, px-4, flex items-center justify-between, hover:bg-white/5)
└── Footer Hint Bar (px-4 py-3, text-xs text-muted, flex gap-4)

TYPED INTERFACE:
interface CommandItem {
  id: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  shortcut?: string[];
  onSelect: () => void;
}
```

---

## 2. Server API & Typed Contracts (Full-Stack Bridge)

When designing features requiring backend communication:
1. **Define Strict TypeScript Types:**
   ```ts
   export interface ApiResponse<T> {
     success: boolean;
     data?: T;
     error?: {
       code: string;
       message: string;
       recoveryAction?: string;
     };
   }
   ```
2. **Handle All HTTP Status Codes in UI:**
   - `200/201`: Transition to Success State.
   - `400/422`: Form field inline validation errors.
   - `401/403`: Auth modal or redirect to login.
   - `429`: Rate limit friendly cooldown indicator.
   - `500`: System error recovery state with retry CTA.

---

## 3. DOM & Bundle Performance Optimization
- **Tree-Shaking:** Import only specific icons (`import { Search } from 'lucide-react'`).
- **Image Optimization:** Modern WebP format with `loading="lazy"` and explicit `width`/`height` to eliminate Cumulative Layout Shift (CLS).
- **Virtualization:** For lists $>100$ items, use virtual scrolling to maintain 60fps DOM rendering.
