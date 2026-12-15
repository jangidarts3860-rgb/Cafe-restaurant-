# Android Platform Reference

Use current Android guidance and native Compose/View behavior. Material 3 Expressive complements Android 16 and newer system styling, but brand and product needs still matter.

## Structure
- Prefer standard top app bars, navigation bars/rails, sheets, dialogs, snackbars, menus, and system pickers.
- Support predictive back and preserve app state when users leave and return.
- Handle system bars, cutouts, IME/keyboard, edge-to-edge layout, rotation, tablets, foldables, and window resizing.
- Choose navigation bar, rail, or drawer adaptively by available width and information architecture.

## Visual system
Material 3 supports color schemes, typography, shape, component, and motion schemes. Dynamic color can personalize eligible apps, but do not use it when regulatory status colors or brand requirements would become ambiguous. Material 3 Expressive is an option, not a mandate for playful motion or oversized shapes.

## Typography and interaction
- Use scalable `sp` text and support user font-size settings.
- Interactive targets should generally reserve at least 48×48dp.
- Provide ripple/pressed feedback where platform-appropriate.
- Avoid gesture-only actions and tiny icon targets.

## Accessibility
Support TalkBack, Switch Access, Voice Access, font scaling, high-contrast text/settings where available, color correction, remove animations/animator scale, and clear content descriptions. Compose semantics must expose role, state, action, and relationships.

## Permissions
Use current runtime permission and privacy behavior. Ask in context, explain benefit before the system request, allow denial, and handle "don't ask again" with a clear Settings path only when needed. Avoid requesting broad SMS, call-log, contacts, accessibility-service, or overlay access unless the core feature and store policy genuinely permit it.

## Performance
Test budget Android devices, slow network, low memory, process death, battery saver, dark theme if supported, and offline recovery. Avoid expensive blur and excessive simultaneous animation.

## Financial and destructive actions
Show exact amount, destination, fees, and status. Prevent duplicate submission. Keep processing, success, pending, failed, and reversed states distinct. Use system biometrics securely.

## QA
Test phone, tablet/foldable widths, font scaling, TalkBack order, predictive back, keyboard, system navigation modes, dynamic color if supported, offline state, and process restoration.

---

## Material 3 Dynamic Color & Tonal Palette Architecture

Material You generates dynamic palettes from user wallpaper using the HCT (Hue, Chroma, Tone) color space. Ensure dynamic palettes never destroy usability:

```
[User Wallpaper Seed Color]
             │
      HCT Algorithm
             │
  ┌──────────┬──────────┬──────────┬──────────┬──────────┐
  ▼          ▼          ▼          ▼          ▼
Primary  Secondary   Tertiary   Neutral  Neutral Variant
(Accent) (Subtle)    (Contrast) (Surface) (Borders/Icons)
```

### 1. Tonal Value Pairing Rules
Always pair contrasting tones for readable typography and accessibility:
- Light Theme: Container tone `90` with content tone `10` (e.g., `primaryContainer` #EADDFF with `onPrimaryContainer` #21005D).
- Dark Theme: Container tone `30` with content tone `90` (e.g., `primaryContainer` #4F378B with `onPrimaryContainer` #EADDFF).

### 2. NON-NEGOTIABLE SAFETY RULE: Semantic Protection Gate
Never dynamically tint semantic feedback states with wallpaper colors:
- **Error States:** Must remain canonical Error Red (`#BA1A1A` in Light, `#FFB4AB` in Dark).
- **Warning States:** Must remain amber/orange (`#E28500`).
- **Success States:** Must remain green (`#138636` in Light, `#75D686` in Dark).
Dynamically tinting an error message with a user's pastel pink or green wallpaper creates dangerous cognitive confusion in financial or medical apps.

---

## Predictive Back Navigation Paradigm

Starting with Android 14+, back navigation provides a real-time gesture preview before the user completes the swipe:

```
[User starts edge swipe] ────► [Current screen shrinks & translates]
                                      │
               ┌──────────────────────┴──────────────────────┐
               ▼                                             ▼
       [Commit: Swiped >35%]                         [Cancel: Swiped <35%]
  Navigates to previous screen                 Current screen snaps back to 100%
```

### 1. Three Core Preview Patterns
- **Cross-Activity Preview:** The current screen shrinks slightly into a card (`scale: 0.92`, `border-radius: 28dp`), revealing the previous screen underneath.
- **Back-to-Home Preview:** When on the top-level screen, swiping back reveals the user's home launcher wallpaper.
- **Modal Bottom Sheet Back-Peek:** Swiping back while a sheet is open slightly shifts the sheet downward, signaling that releasing will dismiss it.

### 2. Top-Level Destination Safety Rule
Top-level tab screens (e.g., Home, Orders, Profile) must never exit the app on a single back swipe. Enforce a 2-tap exit safety guard with a brief Snackbar:
```kotlin
// Android BackHandler Guard
BackHandler(enabled = isTopLevel) {
    if (backPressedOnce) {
        activity.finish()
    } else {
        backPressedOnce = true
        showToast("Press back again to exit")
        coroutineScope.launch { delay(2000); backPressedOnce = false }
    }
}
```

---

## Canonical Window Size Classes (Adaptive Breakpoints)

Android runs across phones, foldables, tablets, and desktops. Design adaptively using Material 3 Window Size Classes:

| Size Class | Screen Width | Primary Navigation | Layout Architecture |
|---|---|---|---|
| **Compact** | `< 600dp` (Standard Phones) | Bottom Navigation Bar (3–5 destinations) + FAB | Single-column vertical scroll. Full-screen sub-pages. |
| **Medium** | `600dp – 839dp` (Foldables unfolded, 7-8" Tablets) | Navigation Rail (80dp left side) | Two-pane List-Detail layout (List on left, Detail on right). |
| **Expanded** | `≥ 840dp` (Large Tablets, Desktop, Foldable wide) | Persistent Navigation Drawer (280dp) | Three-pane layout (Nav Drawer + Master List + Detail Canvas). |

---

## Budget Hardware & Emerging Market Constraints (Bharat / Global)

Over 70% of Android devices in emerging markets are budget models (2GB–4GB RAM, 720p HD resolution, MediaTek / Snapdragon 400 series chipsets):

### 1. 720p HD Density Optimization
- A 720p screen typically renders at `320dp – 360dp` logical width.
- Avoid multi-column button rows (e.g., "Cancel" + "Save Draft" + "Confirm"). On 360dp screens, these buttons will wrap awkwardly or truncate labels. Use full-width vertical stacked buttons instead:
  - Primary CTA on top (`w-full`, 48dp height).
  - Secondary/Text CTA underneath (`w-full`, 48dp height).

### 2. GPU Rendering Budget (Zero Frame Drops)
- **Eliminate Heavy CSS Blur:** CSS `backdrop-filter: blur(20px)` or multiple stacked `box-shadow` layers will drop frame rates to <20fps on budget Mali GPUs.
- **Surface Elevation via Tone & Outline:** Instead of heavy drop shadows, use Material 3 Surface Tones (`surfaceContainerHigh`) with a subtle 1px border (`colorOutlineVariant` #CAC4D0).

### 3. Offline-First Sync Cues
On patchy 3G/4G networks, network calls will fail or lag. Always provide visible sync status:
- **Pending Sync:** Show a non-blocking cloud-sync icon with label: *"Saved offline. Will sync when back online."*
- **Optimistic UI:** Immediately update local list items when the user adds/edits data, then quietly sync with Room DB and WorkManager in the background.