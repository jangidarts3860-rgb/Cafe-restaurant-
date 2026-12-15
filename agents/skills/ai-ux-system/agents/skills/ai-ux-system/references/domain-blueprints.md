# Industry-Specific Signature Layout Blueprints (`/doc` to Senior UI Bridge)

> **Purpose:** When the AI Agent reads `/doc/prd.md`, `/doc/wireframes.md`, and `/doc/content-inventory.md`, it must NEVER default to a generic 3-column card grid. It must match the project's domain from `/doc/prd.md` to one of the **6 Signature Architectural Blueprints** below so every project looks uniquely crafted by a Principal Designer and Senior Engineer.

---

## 1. How `/doc` Maps to Signature Blueprints (Dynamic Discovery & Live Sync)

1. **Dynamically Scan `/doc/` (or `/docs/`):** List and read all files inside `/doc/` rather than assuming fixed filenames. Whether the user provides standard files (`prd.md`, `ia-sitemap-userflow.md`, `design-system.md`, `content-inventory.md`, `wireframes.md`) or custom/modified documentation files, extract the core domain (Portfolio, SaaS Workbench, FinTech Ledger, E-Commerce Storefront, AI Studio, or Health/EdTech).
2. **Lock Tokens & Live Updates:** Lock in the exact canvas color, primary accent, and font stack (Display + Body + Mono) from `/doc/`, and immediately re-sync if any `/doc/` file is edited mid-project.
3. **Render with Grounded Content & Spatial Math:** Render every section using the documented copy/wireframes and the domain's **Spatial Grid Math** and **Zero-Pill Metadata Discipline** below.

---

## 2. The 6 Industry Signature Layout Blueprints

### Blueprint A: Creative Portfolio & Design Case Studies (Editorial Authority)
- **Best For:** Product Designer Portfolios, Creative Agencies, Architectural Studios, Case Study Showcases.
- **Spatial Architecture:**
  - **Hero:** Asymmetric editorial statement (`max-w-4xl` display headline in `Outfit`, `text-wrap: balance`) + quiet inline availability status (`Available for Q4 Select Mandates · Senior Product Architect`).
  - **Case Study Grid:** Full-bleed or asymmetric 2-column showcase with **`8px` tight image spacing** (`gap-2`) inside case-study galleries, surrounded by generous `64px–96px` vertical section rhythm.
  - **Metadata Rule (Zero-Pill):** Never put `[UX Research] [Figma] [Case Study]` inside pill boxes on project cards. Write clean editorial kickers: `01 / FINTECH LEDGER · UX ARCHITECTURE · CASE STUDY`.
- **Senior Dev Requirement:** Smooth category filtering (`All · Product Systems · Motion Craft`), interactive case-study drawer/reader, and keyboard navigation (`Esc` to close).

### Blueprint B: B2B SaaS & Developer Workbench (Linear / Raycast Precision)
- **Best For:** Project Management, Analytics Consoles, DevTools, CRM, Workflow Automation.
- **Spatial Architecture:**
  - **Workspace Shell:** Fixed left sidebar (`240px–260px` width) + Top contextual breadcrumb header (`Projects / Core Engine / Active Sprint`) + Main single-elevation canvas.
  - **Data Density:** Compact table rows (`36px–44px` height) with `1px` subtle dividers (`divide-y divide-neutral-800`). Never nest cards inside cards.
  - **Numeric Discipline:** All metrics, latencies, and counters MUST use `tabular-nums` and monospace (`JetBrains Mono`) so columns align to the pixel.
- **Senior Dev Requirement:** Working live search input, status segment filters, keyboard shortcut trigger (`⌘K`), and 4 complete data states (Populated, Filtered Empty, Loading Skeleton, Error Recovery).

### Blueprint C: FinTech, Banking & Institutional Wealth (Stripe / Wise Trust)
- **Best For:** Payment Gateways, Crypto Ledgers, Wealth Dashboards, UPI / Invoice Platforms.
- **Spatial Architecture:**
  - **Ledger Hierarchy:** Top summary strip (Net Liquidity, 24h Volume, Settlement Status in `tabular-nums`) + Split Master-Detail transaction ledger + Quick Transfer action rail.
  - **Color & Status Discipline:** 80% neutral slate/obsidian structure, 15% primary action, 5% semantic status (`Emerald` for settled, `Amber` for pending verification, `Crimson` for failed—always paired with an icon and text label, never color alone).
- **Senior Dev Requirement:** Interactive currency/timeframe switcher (`24H | 7D | 30D | ALL`), transaction row inspector, and real-time fee/conversion calculator.

### Blueprint D: Editorial E-Commerce & Luxury Retail (Apple / Aesop Craft)
- **Best For:** D2C Brands, Hardware Products, Fashion & Apparel, Curated Marketplaces.
- **Spatial Architecture:**
  - **Hero:** 2-column split (`items-stretch`, 7:5 ratio) with edge-to-edge studio product photography on one side and restrained typographic storytelling + single high-contrast CTA on the other.
  - **Product Grid:** Aspect-locked media containers (`aspect-[4/5]` or `aspect-square`) with subtle hover zoom (`scale-[1.02]` over `300ms`), clean unboxed title + tabular price underneath.
- **Senior Dev Requirement:** Working variant selector (size/finish), live slide-over cart drawer with subtotal math, and instant filter chips.

### Blueprint E: Generative AI & Prompt Studio (Focused Canvas)
- **Best For:** AI Copilots, Design-to-Code Engines, Prompt Libraries, Media Synthesis Tools.
- **Spatial Architecture:**
  - **Workbench Canvas:** Central artifact stage (70% viewport) + Collapsible parameter inspector rail + Floating bottom or top command dock (`prompt-motion` blur-fade entrance).
  - **Comparison Mechanics:** Interactive `Before vs. After` diff toggle or split inspector so users can verify AI transformation quality immediately.
- **Senior Dev Requirement:** Working prompt preset switcher, live output state transition (Skeleton → Streaming/Refining → Final Artifact), and 1-click copy/export with confirmation toast.

### Blueprint F: Health, MedTech & EdTech (Humanist Clarity)
- **Best For:** Patient Portals, Habit Trackers, Interactive Learning Platforms, Clinical Dashboards.
- **Spatial Architecture:**
  - **Cognitive Calm:** High breathing room (≥35% open canvas), warm-tinted neutral surfaces, clear progress milestones, and zero intimidating technical jargon.
  - **Action Ergonomics:** Minimum `48px` touch targets, step-by-step progressive disclosure (max 1 primary question or task per card).

---

## 3. Universal Senior Architect Rules (Applied Across All Blueprints)

1. **Zero-Pill Static Metadata:**
   - ❌ **Amateur AI:** `<span class="rounded-full bg-indigo-500/10 px-2.5 py-0.5">Case Study</span> <span class="rounded-full bg-neutral-800 px-2.5 py-0.5">Fintech</span>`
   - ✅ **Senior Designer:** `<p class="text-xs font-mono tracking-wider uppercase text-neutral-400">Case Study · UX Architecture · 6 Min Read</p>`
2. **Container & Radius Math:**
   - Outer container padding must always be $\ge$ inner gap between children.
   - Nested border radius follows $r_{\text{inner}} = r_{\text{outer}} - \text{padding}$ (e.g., `rounded-2xl` (`16px`) outer card with `p-2` (`8px`) padding uses `rounded-lg` (`8px`) inner element).
3. **No Mechanical Code Prefixes:**
   - Never write `// 01 ARCHITECTURE` or `>_ SYSTEM_ONLINE`. Use natural human editorial numbering (`01. System Architecture` or `Chapter 01`).
4. **100% Working Interactive Handlers:**
   - Every tab, filter, search bar, modal trigger, and copy button rendered in the UI must have a working React state handler.
