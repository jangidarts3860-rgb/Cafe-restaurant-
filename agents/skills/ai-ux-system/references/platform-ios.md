# iOS Platform Reference

Use current Apple Human Interface Guidelines and native components as primary authority. This file gives durable principles, not a substitute for current official documentation.

## Structure
- Use standard navigation stacks, tab bars, sheets, alerts, menus, and system controls when they fit.
- Preserve predictable back navigation and interactive edge-swipe behavior.
- Respect safe areas, Dynamic Island/notch regions, home indicator, keyboard, and device rotation.
- Use sheets for contextual tasks; use full screen only when focus or security requires it.

## Current visual behavior
Modern Apple platforms use dynamic materials including Liquid Glass in system controls and navigation. Standard SwiftUI/UIKit/AppKit components inherit current appearance automatically. Do not manually apply translucent glass everywhere. Custom material must preserve readability, hierarchy, contrast, and Reduce Transparency behavior.

## Typography and content
- Prefer Dynamic Type and semantic text styles.
- Support large accessibility sizes without clipping or horizontal scrolling for primary content.
- Use concise labels and familiar SF Symbols where available.
- Localize dates, currency, plurals, and right-to-left behavior where relevant.

## Interaction
- Minimum comfortable touch target is generally 44×44pt.
- Use system gestures consistently and provide visible alternatives for hidden gestures.
- Give immediate pressed-state feedback.
- Use haptics only for meaningful selection, confirmation, warning, or boundary feedback.

## Accessibility
Support VoiceOver, Dynamic Type, Bold Text, Increase Contrast, Reduce Transparency, Reduce Motion, Switch Control, Voice Control, and Full Keyboard Access where relevant.

## Privacy and permissions
Use purpose strings that explain real benefit. Ask permission in context, before the system prompt, and provide a usable denied state. Never imply that permission is mandatory when the feature can degrade gracefully.

## Financial and destructive actions
Show exact amount, account, consequence, and confirmation. Use biometric authentication only through approved system APIs. Never imitate an OS permission or authentication dialog.

## QA
Test small and large iPhones, light/dark appearance if supported, Dynamic Type, keyboard, landscape where applicable, offline and interrupted states, VoiceOver order, and current iOS SDK behavior.

---

## Dynamic Island & Live Activities Architecture (Apple HIG)

Live Activities present real-time, glanceable status in the Dynamic Island and on the Lock Screen. Design for all 4 presentation configurations:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Compact View:                                            │
│    [Leading: App Icon/Logo]  •••••••••  [Trailing: 14 min]  │
│                                                             │
│ 2. Minimal View (2 Apps Active):                            │
│    [App A Circle Icon]       •••••••••  [App B Circle Dot]  │
│                                                             │
│ 3. Expanded View (Long Press):                              │
│    ┌───────────────────────────────────────────────────┐    │
│    │  [Food Delivery Progress]           ETA: 14 min   │    │
│    │  ●═══════════════════●──────────────○             │    │
│    │  Driver: Ramesh K. (White Honda Activa)           │    │
│    │  [Call Driver Button]         [Track Live Map]    │    │
│    └───────────────────────────────────────────────────┘    │
│                                                             │
│ 4. Lock Screen Banner View:                                 │
│    Full-width persistent banner (360×160pt max),            │
│    liquid glass background, live progress bar & actions.   │
└─────────────────────────────────────────────────────────────┘
```

### Dynamic Island Rules
1. **Compact Leading (Left):** Maximum 22×22pt area. Reserved strictly for brand glyph, delivery icon, or vehicle state.
2. **Compact Trailing (Right):** Maximum 40×22pt area. Reserved strictly for vital numerical metrics (e.g., `14 min`, `₹450`, `Score 2-1`). Keep text ≤3 characters or use standard SF Symbol gauges.
3. **Expanded Modal (Long Press):** Canvas width 360pt, height up to 160pt. Must include a clear primary metric, linear progress track, secondary metadata, and up to 2 actionable button controls.
4. **Minimal Mode (Collision):** When two distinct apps are running Live Activities, iOS splits the island. Your app must degrade gracefully into either a standalone leading icon or an attached trailing circular dot.

---

## Apple Materials & Liquid Glass Mechanics

Apple uses materials to separate foreground interactive elements from underlying background content while maintaining ambient continuity:

### 1. Hierarchy of Blur Materials
- **`.ultraThinMaterial` / `systemUltraThinMaterial`:** Use only for subtle modal backdrops and search field overlays where maximum background context must shine through.
- **`.thinMaterial` / `systemThinMaterial`:** Standard for non-focused secondary cards and sheet backgrounds.
- **`.regularMaterial` / `systemMaterial`:** The default workhorse for navigation bars, tab bars, and floating utility toolbars.
- **`.thickMaterial` / `systemThickMaterial`:** High-contrast floating panels, context menus, and notifications.
- **`.ultraThickMaterial` / `systemChromeMaterial`:** Full opaque feeling with slight edge vibrancy; used in high-contrast modal alerts.

### 2. Saturation & Tinting Rules
- **Never over-saturate glass:** Translucent card backgrounds must never exceed 10%–15% tint color saturation. Over-saturated glass creates color bleeding and renders white text unreadable over colorful wallpapers.
- **Inner Rim Lighting (Hairline Stroke):** Premium Apple cards simulate refraction with a subtle 0.5pt or 1pt inner stroke:
  ```css
  /* Apple-style Liquid Glass Card */
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.35);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.6);
  ```

### 3. Accessibility Degradation (Mandatory)
When the user enables **Reduce Transparency** in iOS Settings (`UIAccessibility.isReduceTransparencyEnabled`):
- Drop all `backdrop-filter` blur immediately.
- Switch to 100% solid surfaces (`UIColor.systemBackground` or `#FFFFFF` in Light Mode, `#1C1C1E` in Dark Mode).
- Ensure 1px solid high-contrast borders (`UIColor.separator` or `#E5E7EB`) outline all card boundaries.

---

## Safe Area & Home Indicator Spatial Mathematics

Every layout on iOS must respect physical device hardware geometry:

### 1. The Canonical iOS Vertical Formula
```
[Top Notch / Dynamic Island: 44pt–59pt Safe Area]
─────────────────────────────────────────────────
[Navigation Bar: 44pt (Standard) or 96pt (Large Title)]
─────────────────────────────────────────────────
[Scrollable Content Area]
─────────────────────────────────────────────────
[Bottom Tab Bar: 49pt Content Height]
[Bottom Safe Area / Home Indicator: 34pt Height]
─────────────────────────────────────────────────
Total Bottom Bar Height = 49pt + 34pt = 83pt
```

### 2. Floating Action Buttons (FAB) & Sticky Bottom Footers
- **The Home Indicator Collision Trap:** Never stick a button to the bottom edge (`bottom: 0px`). The iOS Home Indicator pill occupies the bottom 34pt and will capture user swipe gestures, causing missed button taps.
- **Correct Bottom Padding Formula:**
  ```css
  /* CSS Safe Area Clamp */
  padding-bottom: max(env(safe-area-inset-bottom), 16px);
  ```
  In SwiftUI: `.padding(.bottom, geometry.safeAreaInsets.bottom > 0 ? 0 : 16)`.

---

## SF Symbols Optical Weight Alignment

Icons must never look lighter, heavier, or misaligned compared to their accompanying typography:

### 1. 1-to-1 Weight Matching
Always match SF Symbol weight to the exact font weight of adjacent text:
- Body Text (`SF Pro Regular 17pt`) → `Image(systemName: "gear").symbolRenderingMode(.monochrome).fontWeight(.regular)`
- Card Title (`SF Pro Semibold 20pt`) → `Image(systemName: "checkmark.circle.fill").fontWeight(.semibold)`
- Bold Badge (`SF Pro Bold 13pt`) → `Image(systemName: "bell.badge.fill").fontWeight(.bold)`

### 2. Baseline Alignment
Never use absolute pixel offsets to align icons with text. Wrap in standard horizontal stacks with `.alignmentGuide(.lastTextBaseline)` or use SwiftUI's native `.font(.body)` on the SF Symbol so iOS automatically aligns the icon's optical baseline with the text's cap-height.

---

## Apple Haptic Engine Taxonomy (UIFeedbackGenerator)

Haptics provide physical confirmation of digital actions. Map system events strictly to Apple's native haptic vocabulary:

| User Action / Event | Recommended Haptic API | Physical Sensation |
|---|---|---|
| Value changed in Picker Wheel, Segment Switch, Tab Click | `UISelectionFeedbackGenerator().selectionChanged()` | Crisp, ultra-light tick |
| Standard button tap, subtle list reorder | `UIImpactFeedbackGenerator(style: .light).impactOccurred()` | Soft, gentle tap |
| Toggle switch flipped, filter chip activated | `UIImpactFeedbackGenerator(style: .medium).impactOccurred()` | Solid mechanical click |
| Drag item snaps into drop zone, sheet reaches max detent | `UIImpactFeedbackGenerator(style: .heavy).impactOccurred()` | Deep, firm physical thud |
| Payment successful, FaceID authorized, form saved | `UINotificationFeedbackGenerator().notificationOccurred(.success)` | Dual rising pulse (da-da) |
| Approaching credit limit, low battery warning | `UINotificationFeedbackGenerator().notificationOccurred(.warning)` | Hesitant vibration warning |
| Wrong PIN, card payment declined, validation error | `UINotificationFeedbackGenerator().notificationOccurred(.error)` | Rapid 3-beat triple pulse |