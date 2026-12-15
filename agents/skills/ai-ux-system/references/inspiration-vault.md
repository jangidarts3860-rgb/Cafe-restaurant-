# Curated Design & Motion Inspiration Vault (Anti-Generic Reference Engine)

> **Purpose:** Senior designers never design in a vacuum—they study curated vaults (`prompt-motion.com`, `godly.website`, `mobbin.com`, `awwwards.com`, `craft.do`, Emil Kowalski & Rauno Freiberg interaction labs) to extract **signature motion choreography, optical depth, and spatial rhythm** without copying generic templates.

---

## 1. How the AI Agent Uses Design & Motion Reference Sites

When a user mentions a reference platform (e.g., *"Make the motion like prompt-motion.com"*, *"Give it Godly.website editorial feel"*, *"Use Mobbin-style onboarding flow"*) or asks for **non-generic signature craft**, the AI Agent must extract **3 structural layers** instead of copying surface colors:

1. **The Physics Layer (Timing & Spring Choreography):** How elements accelerate, decelerate, and stagger.
2. **The Optical Layer (Surface, Specular Borders & Lighting):** How 1px borders, subtle noise, and inner highlights create tactile realism.
3. **The Spatial Layer (Asymmetry & Negative Space):** How ≥35% open canvas and contrasting typographic scale create focal tension.

---

## 2. Prompt-Motion (`prompt-motion.com`) — Signature Animation Recipes

Inspired by `prompt-motion.com` and modern motion-prompt libraries, never use flat `transition-all duration-300`. Use these exact **Prompt-to-Motion Blueprints**:

### Recipe A: "Fluid Staggered Cascade" (Hero & Bento Reveal)
- **Visual Feel:** Elements rise effortlessly from a 12px vertical offset with subtle de-blurring, arriving like precision camera lenses locking into focus.
- **Mathematical Spec:**
  - Initial state: `opacity: 0; transform: translateY(12px) scale(0.985); filter: blur(4px);`
  - Final state: `opacity: 1; transform: translateY(0) scale(1); filter: blur(0px);`
  - Curve: `cubic-bezier(0.16, 1, 0.3, 1)` (Apple/Linear Quintic Out)
  - Duration: `420ms`
  - Stagger interval: `55ms` per child (`animation-delay: calc(var(--index) * 55ms)`)

### Recipe B: "Tactile Magnetic Press & Specular Shift" (Interactive Cards & CTAs)
- **Visual Feel:** Buttons and cards respond like physical anodized aluminum keys with instantaneous compression and a top-edge light catch.
- **Mathematical Spec:**
  - Hover: `transform: translateY(-1px); border-color: rgba(255,255,255,0.18);`
  - Active/Press: `transform: scale(0.98); transition-duration: 90ms;`
  - Top Specular Highlight: `box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.14);`

### Recipe C: "Shared-Axis Morphing Pill" (Tabs & Segmented Controls)
- **Visual Feel:** Instead of blinking active states on/off, the active background pill glides horizontally across tabs with spring inertia.
- **Mathematical Spec:**
  - Curve: `cubic-bezier(0.22, 1, 0.36, 1)`
  - Duration: `260ms`
  - Property: `transform: translateX(var(--active-tab-offset))` + width interpolation.

### Recipe D: "Contextual Layout Drawer / Command Dock" (Dynamic Island / Raycast Style)
- **Visual Feel:** Container expands organically from its trigger origin rather than popping into existence from nowhere.
- **Mathematical Spec:**
  - Origin: `transform-origin: top center` (for dropdowns) or `bottom center` (for floating docks).
  - Enter: `opacity: 0; transform: scale(0.94) translateY(-6px)` → `opacity: 1; transform: scale(1) translateY(0)`
  - Curve: `cubic-bezier(0.16, 1, 0.3, 1)` over `240ms`.

---

## 3. World-Class Reference Taxonomy (Where to Draw Inspiration By Need)

| Design Dimension | Reference Archetype | What to Extract (The "Why") | What NEVER to Copy |
|---|---|---|---|
| **Motion & Micro-Physics** | `prompt-motion.com`, Emil Kowalski, Rauno Freiberg | Spring damping, blur-to-sharp entrance (`blur(4px)` → `0`), `cubic-bezier(0.16, 1, 0.3, 1)` | Slow >600ms blocking animations that delay user action |
| **Web Editorial & Craft** | `godly.website`, `awwwards.com` | High-contrast display typography, asymmetric bento grids, 35%+ negative space | Unreadable custom cursors or scroll-hijacking that breaks usability |
| **Real-World User Flows** | `mobbin.com`, `pageflows.com` | Frictionless onboarding steps, thumb-zone bottom sheets, skeleton-to-data transitions | Dark-pattern upsells or cluttered multi-row navbars |
| **Component Precision** | `linear.app`, `raycast.com`, `vercel.com` | Hairline `1px` borders (`white/8`), keyboard shortcut badges (`⌘K`), zero-bounce utility | Making every single app dark-mode-only when light mode is needed |

---

## 4. Anti-Generic Guardrail (How to Prevent "Same-Looking" AI Output)

1. **Never Reuse the Same Layout Twice in a Row:** Alternate between **Asymmetric Split Hero**, **Editorial Typographic Grid**, **Interactive Command Workbench**, and **Focused Single-Task Canvas** based on the product's primary user goal.
2. **Domain-Specific Motion Personality:**
   - *FinTech / Banking:* Crisp, zero-overshoot deceleration (`cubic-bezier(0.2, 0, 0, 1)`, `220ms`) — projects institutional stability.
   - *Creative / Consumer / AI Studio:* Fluid blur-fade + subtle spring (`cubic-bezier(0.16, 1, 0.3, 1)`, `380ms`) — projects craft and intelligence.
   - *Enterprise Data / DevTools:* Instantaneous micro-feedback (`100ms–150ms`) — prioritizes keyboard speed over theatrical effects.
