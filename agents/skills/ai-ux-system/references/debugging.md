# Systematic Debugging Principles

Use this file as a reference for investigating bugs, test failures, or unexpected UI behaviors. 

## The Iron Law of Debugging
Seek the root cause before attempting fixes. Symptom fixes often create new bugs.

## Recommended Debugging Phases

### Phase 1: Root Cause Investigation
Before proposing a fix, consider:
1. **Read Error Messages Carefully**: Read stack traces completely, noting file paths and error codes.
2. **Reproduce Consistently**: Identify the exact steps to trigger the bug. If it's not reproducible, gather more data.
3. **Check Recent Changes**: Git diffs, new dependencies, and config changes are prime suspects.
4. **Gather Evidence in Multi-Component Systems**: Add diagnostic instrumentation at component boundaries (e.g. logging data in and out) to locate the failure point.
5. **Trace Data Flow**: Trace backward from where the bad value appears to where it originated.

### Phase 2: Pattern Analysis
Find the pattern before fixing:
1. Find working examples in the same codebase.
2. Compare the broken code against reference implementations.
3. Identify differences, however small.
4. Understand dependencies, environmental assumptions, and configuration.

### Phase 3: Hypothesis and Testing
1. Form a single, specific hypothesis ("I think X is the root cause because Y").
2. Make the smallest possible change to test the hypothesis (one variable at a time).
3. Verify if the change worked before continuing.

### Phase 4: Implementation
1. **Create a Failing Test Case** (if possible) before implementing the fix.
2. Implement a single fix addressing the root cause. Avoid bundled refactoring.
3. Verify the fix against the test case and ensure no side effects occurred.
4. If multiple fixes fail, step back and question the architecture. The pattern itself might be fundamentally flawed.

## Red Flags (Indicators to reconsider your approach)
- "Quick fix for now, investigate later"
- "Add multiple changes, run tests"
- Each fix reveals a new problem in a different place (Architectural smell).

*Note: This is a guideline for complex issues. Simple, obvious typos do not strictly require this rigorous process, but they do require validation.*

---

## The UI/UX & Frontend Diagnostics Engine

In visual software, surface-level hacks (like slapping `overflow-x: hidden` on `body` or using `z-index: 99999`) create destructive downstream bugs. Always diagnose the exact CSS/rendering trigger using the protocols below.

---

### Bug 1: The Mobile Horizontal Wiggle (Ghost X-Scroll)
- **Symptom:** Mobile screen wiggles horizontally by 1–5px when swiping vertically.
- **The Amateur Hack:** Slapping `overflow-x: hidden` on `<body>` (breaks sticky positioning and hides broken layout).
- **The Root Cause:**
  1. Using `w-screen` instead of `w-full` (`w-screen` includes the vertical scrollbar width, causing a 15px overflow).
  2. Fixed margins or absolute elements positioned beyond `100vw`.
  3. Unconstrained flex children refusing to shrink.
- **Diagnostic Console Snippet (Run in DevTools):**
  ```javascript
  document.querySelectorAll('*').forEach(el => {
    if (el.offsetWidth > document.documentElement.offsetWidth) {
      console.warn('Overflow Culprit:', el);
    }
  });
  ```
- **The Permanent Fix:**
  - Replace `w-screen` with `w-full max-w-full`.
  - Add `box-sizing: border-box` globally (default in Tailwind).
  - Wrap horizontal scroll containers with `overflow-x-auto overscroll-x-contain`.

---

### Bug 2: Flexbox Text Truncation & Overflow Collapse (`min-w-0` Trap)
- **Symptom:** A flex container containing a user's name or title refuses to truncate (`...`) and stretches off-screen or pushes adjacent action icons out of view.
- **The Root Cause:** Flex children have a CSS specification default of `min-width: auto`. This forces the flex item to expand to the full intrinsic width of its text content, ignoring `truncate` or `overflow: hidden`.
- **The Permanent Fix:**
  ```html
  <!-- CORRECT: min-w-0 allows the flex child to shrink below intrinsic content width -->
  <div class="flex items-center gap-3 w-full">
    <div class="w-10 h-10 shrink-0 rounded-full bg-slate-200"></div>
    <div class="min-w-0 flex-1">
      <p class="truncate font-medium text-slate-900">Extremely Long User Name That Should Not Break</p>
      <p class="truncate text-xs text-slate-500">user@verylongdomainname.example.com</p>
    </div>
    <button class="shrink-0 px-3 py-1.5 rounded-lg bg-indigo-600 text-white">Action</button>
  </div>
  ```

---

### Bug 3: Stacking Context & The Z-Index Black Hole
- **Symptom:** Setting `z-index: 99999` on a modal, tooltip, or dropdown still leaves it trapped underneath an adjacent card or header.
- **The Root Cause:** A parent element created a new **Stacking Context**. Once trapped in a lower stacking context, no amount of `z-index` will ever allow a child to render above elements in a higher stacking context.
- **Stacking Context Triggers:**
  - `transform` (any value other than `none`, e.g. `scale(1)` or `translate(0)`)
  - `opacity` less than `1`
  - `filter` or `backdrop-filter`
  - `will-change` with opacity or transform
  - `isolation: isolate`
- **The Permanent Fix:**
  1. Add `isolation: isolate` to component boundaries to prevent accidental stacking leakage.
  2. For Modals, Tooltips, and Dropdowns: Mount them to a top-level **Portal** (`document.body`) outside local component nesting.
  3. Strict Z-Index Scale (Never use arbitrary integers):
     - Base content: `z-0`
     - Elevated cards / stickies: `z-10`
     - Sticky Header / Nav: `z-20`
     - Dropdowns / Popovers: `z-30`
     - Modal Backdrop & Dialog: `z-40` & `z-50`
     - Global Toast / Notifications: `z-60`

---

### Bug 4: iOS Safari Mobile UX Traps (100vh, Auto-Zoom & Safe Areas)
- **Symptom A: Bottom CTA Covered by Safari Address Bar:**
  - *Root Cause:* `100vh` calculates viewport height *including* the collapsed browser chrome bar.
  - *Fix:* Always use **`min-h-[100dvh]`** (Dynamic Viewport Height) or **`100svh`** (Short Viewport Height). Never use raw `100vh` on mobile web.
- **Symptom B: iOS Auto-Zooms In When Tapping Input:**
  - *Root Cause:* iOS Safari automatically zooms in and breaks the layout if an `<input>` or `<select>` has a font-size smaller than `16px`.
  - *Fix:* Ensure all mobile inputs have **`font-size: 16px` (`text-base`)** minimum. (You can still style helper labels smaller).
- **Symptom C: Content Clipped by Home Bar / Notch:**
  - *Fix:* Enforce safe-area padding: `pb-[env(safe-area-inset-bottom,16px)]` and `pt-[env(safe-area-inset-top,16px)]`.

---

### Bug 5: Cumulative Layout Shift (CLS) & Font Flash (FOIT/FOUT)
- **Symptom:** Page content jumps downward 0.5s after load, causing accidental mis-taps.
- **The Root Cause:**
  1. Images and media rendered without explicit aspect-ratio or dimension placeholders.
  2. Web fonts loading late and swapping with a fallback font that has different glyph metrics.
  3. Dynamic banners or ads inserted asynchronously without reserved height.
- **The Permanent Fix:**
  1. Always declare aspect ratios on image containers (`aspect-video`, `aspect-square`, `aspect-[4/3]`) with a skeleton background.
  2. In `@font-face`, use `font-display: swap` paired with fallback font metric overrides (`size-adjust`, `ascent-override`, `descent-override`) to match fallback line dimensions.
  3. Reserve explicit min-height for async alert banners (`min-h-[48px]`).

---

### Bug 6: Animation Frame Drops & Layout Thrashing (60fps Performance)
- **Symptom:** Sluggish, stuttering animation on budget mobile devices.
- **The Root Cause:** Animating geometric properties triggers the browser's CPU **Layout (Reflow) & Paint** pipeline on every frame.
- **Forbidden Animated Properties:**
  - ❌ `width`, `height`, `margin`, `padding`, `top`, `left`, `right`, `bottom`
- **GPU-Composited Safe Properties (60fps Guarantee):**
  - ✅ `transform: translate3d(x, y, 0)`, `scale()`, `rotate()`
  - ✅ `opacity`
- **Performance Rule:** Apply `will-change: transform` only immediately before animation starts and remove it upon animation completion to prevent excessive GPU memory consumption.

---

### Bug 7: Touch Latency & Sticky Active States on Mobile
- **Symptom:** Buttons feel laggy or remain stuck in their `:active` pressed state during a scroll.
- **The Root Cause:** Mobile browsers wait 300ms to detect double-tap zoom unless told otherwise.
- **The Permanent Fix:**
  - Apply `touch-action: manipulation` to all clickable controls.
  - Pair `:active` states with `select-none` (`user-select: none`) to prevent accidental text highlight bars during tap.

---

### Bug 8: Dark Mode Shadow Invisibility & Surface Flattener
- **Symptom:** Dark mode cards look flat, unlayered, and dead because drop-shadows are invisible against dark slate backgrounds.
- **The Root Cause:** Shadows rely on dark values against light backgrounds. In dark mode, shadows cannot produce visual elevation.
- **The Permanent Fix:**
  - Elevate surfaces using **Lighter Surface Tones** (e.g. Page `#090A0F` → Card `#12151E` → Hover `#1A1F2C`).
  - Add **Hairline Borders:** `border border-white/10`.
  - Add **Optical Inner Top-Edge Highlight:** `box-shadow: inset 0 1px 0 rgba(255,255,255,0.1)`. This mimics overhead light striking the top chamfer of a physical device.

---

## The 5-Minute UI Triage Checklist (Before Shipping Fixes)
- [ ] **Viewport Stress Test:** Tested at 320px (iPhone SE), 375px, 768px, and 1440px. Zero horizontal scrollbar.
- [ ] **Dynamic Content Stress Test:** Tested with empty state, 1-character string, and 200-character overflow string.
- [ ] **Network Throttling Test:** Tested on "Slow 3G" in DevTools. Layout does not shift when images/fonts finish loading.
- [ ] **iOS Safari Simulation:** No input auto-zoom, bottom CTA not clipped by dynamic address bar (`100dvh`).
- [ ] **Accessibility & Contrast:** Verified against WCAG 2.2 AA (4.5:1 text, 3:1 interactive components) in both Light and Dark modes.

