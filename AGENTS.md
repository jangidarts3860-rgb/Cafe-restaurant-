# Workspace Design Guidelines & AI-UX-System Auto-Trigger Rules

## 1. Master Skill Entry Point
Before executing any UI, UX, product strategy, research, audit, design system, copywriting, or frontend engineering task, read and follow:
- `.agents/skills/ai-ux-system/SKILL.md` (or `agents/skills/ai-ux-system/SKILL.md`)
- `.agents/skills/ai-ux-system/skills/00-ux-orchestrator-v2.md`

## 2. Single Source of Truth (`/doc` Dynamic Discovery & Live Sync)
When a `/doc` (or `/docs`) directory is present in the project, dynamically list and read all documentation files inside it as the Single Source of Truth for requirements, copy, layout, and styling. Re-check `/doc` whenever files are updated so live edits are immediately reflected in the UI. Do not auto-create `/doc` unless requested by the user.

## 3. Automatic Activation of the 17-Skill Pipeline
- **`00-ux-orchestrator-v2`**: 5-Stage Gated Principal Design Mentor, First Principles lock, `/doc` & `design-memory.json` tracking, and conflict resolution.
- **`05-ui-execution-v2`**: Industry Layout Blueprints (`references/domain-blueprints.md`), Zero-Pill static metadata, `8px` vertical rhythm, `tabular-nums`, and 100% working state handlers.
- **`13-ai-design-critic-v2`**: Anti-generic quality gate (blocks pill sandwiches, nested card soup, raw hex colors, and fake stats).
- **`08-ux-writing-v2`**: Truthful, direct copy; 3-part error formulas; zero boilerplate designer clichés.
- **`06-interaction-v2`**: Micro-motion with `cubic-bezier(0.16, 1, 0.3, 1)` (`references/inspiration-vault.md`).
- **`16-don-norman-design-roaster`**: Silent 2-pass 5-Gate Quality Controller (First Principles + Norman + Krug + Fogg + Apple HIG/Material).
- **`09-final-design-qa-v2`**: Contrast checks (WCAG 2.2 AA), 5 Universal Screen States, keyboard accessibility, focus rings, and `verify-tokens.cjs`.
