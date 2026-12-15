# 16 - Brand Archetype Style Guide & Token Specs

> **Skill Module:** `16-brand-archetypes`  
> **Purpose:** Pre-configured visual styling tokens, color variables, typography rules, and border/shadow specifications for 5 world-class design archetypes.

---

## 🎨 Archetype 1: Linear Dark Mode (Obsidian Precision)

**Target Product Types:** Developer Tools, SaaS Dashboards, Analytics, AI Code Editors.

### Design Tokens:
- **Canvas / Background:** `#08090A` (`bg-[#08090A]`)
- **Card / Surface:** `#121316` (`bg-[#121316]`)
- **Card Hover Surface:** `#1C1E22` (`bg-[#1C1E22]`)
- **Primary Text:** `#F7F8F8` (`text-[#F7F8F8]`)
- **Muted Text:** `#8A8F98` (`text-[#8A8F98]`)
- **Primary Accent:** `#5E6AD2` (`bg-[#5E6AD2]`, `text-[#5E6AD2]`)
- **Borders:** `1px solid #27282B` (`border-[#27282B]`)
- **Typography:** Inter (Body) + JetBrains Mono (Code/Badges)
- **Border Radius:** `rounded-lg` (`8px`) or `rounded-md` (`6px`)
- **Hover Motion:** `transition-all duration-150 cubic-bezier(0.16, 1, 0.3, 1)`

```tsx
// Sample Linear Dark Card Primitive
export function LinearCard({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  return (
    <div className="bg-[#121316] hover:bg-[#1C1E22] border border-[#27282B] rounded-lg p-5 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-sm group">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[#F7F8F8] font-medium text-sm tracking-tight">{title}</h3>
        {badge && (
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#5E6AD2]/10 text-[#5E6AD2] border border-[#5E6AD2]/20">
            {badge}
          </span>
        )}
      </div>
      <div className="text-[#8A8F98] text-sm leading-relaxed">{children}</div>
    </div>
  );
}
```

---

## 🍏 Archetype 2: Apple Quiet Luxury (Subtle Alabaster)

**Target Product Types:** Portfolio Sites, Executive Tools, Luxury SaaS, Creative Workspaces.

### Design Tokens:
- **Canvas / Background:** `#F5F5F7` (`bg-[#F5F5F7]` in Light Mode) / `#000000` (Dark Mode)
- **Card / Surface:** `#FFFFFF` (`bg-white/80 backdrop-blur-md`)
- **Primary Text:** `#1D1D1F` (`text-[#1D1D1F]`)
- **Secondary Text:** `#86868B` (`text-[#86868B]`)
- **Primary Accent:** `#0066CC` (`text-[#0066CC]`)
- **Borders:** `1px solid rgba(0, 0, 0, 0.08)` (`border-black/10`)
- **Typography:** SF Pro Display / Outfit (Headings) + SF Pro Text / Inter (Body)
- **Border Radius:** `rounded-2xl` (`16px`)
- **Box Shadow:** `shadow-[0_4px_20px_rgba(0,0,0,0.03)]`

```tsx
// Sample Apple Glass Card Primitive
export function AppleCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="bg-white/80 backdrop-blur-md border border-black/10 rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-transform duration-300 hover:scale-[1.01]">
      <span className="text-[12px] font-semibold tracking-wider text-[#86868B] uppercase">{subtitle}</span>
      <h3 className="text-xl font-semibold text-[#1D1D1F] tracking-tight mt-1 mb-3">{title}</h3>
      <div className="text-[#1D1D1F]/80 text-sm leading-relaxed">{children}</div>
    </div>
  );
}
```

---

## 💳 Archetype 3: Stripe Clean Light (Crisp Indigo Slate)

**Target Product Types:** Fintech, E-Commerce, Documentation, Enterprise SaaS.

### Design Tokens:
- **Canvas / Background:** `#FAFAFA` (`bg-[#FAFAFA]`)
- **Card / Surface:** `#FFFFFF` (`bg-white`)
- **Primary Text:** `#0F172A` (`text-[#0F172A]`)
- **Muted Text:** `#475569` (`text-[#475569]`)
- **Primary Accent:** `#6366F1` (`bg-[#6366F1]`, `text-[#6366F1]`)
- **Borders:** `1px solid #E2E8F0` (`border-[#E2E8F0]`)
- **Typography:** Inter
- **Border Radius:** `rounded-xl` (`12px`)
- **Box Shadow:** `shadow-sm hover:shadow-md`

---

## ⚡ Archetype 4: Vercel High Contrast (Stark Monochrome)

**Target Product Types:** Developer Infrastructure, CLI Tools, Open Source Repos.

### Design Tokens:
- **Canvas / Background:** `#000000` (`bg-black`)
- **Card / Surface:** `#0A0A0A` (`bg-[#0A0A0A]`)
- **Primary Text:** `#FFFFFF` (`text-white`)
- **Muted Text:** `#A1A1A1` (`text-[#A1A1A1]`)
- **Borders:** `1px solid #333333` (`border-[#333333]`)
- **Typography:** Inter + Monospace
- **Border Radius:** `rounded-md` (`6px`)

---

## 🎨 Archetype 5: Framer Editorial (Bold Creative)

**Target Product Types:** Portfolios, Digital Magazines, Creative Agencies, Landing Pages.

### Design Tokens:
- **Canvas / Background:** `#0D0D0D` (`bg-[#0D0D0D]`)
- **Card Surface:** `#141414` (`bg-[#141414]`)
- **Accent Primary:** `#FF4F00` (`text-[#FF4F00]`, `bg-[#FF4F00]`)
- **Typography:** Display Serif Accent + Sans Body
- **Border Radius:** `rounded-3xl` (`24px`)
