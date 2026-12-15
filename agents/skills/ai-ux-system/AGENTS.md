# Workspace Design Guidelines & Auto-Trigger Rules

## 1. Single Source of Truth (`/doc` Dynamic Discovery & Live Sync)
When a `/doc` (or `/docs`) directory is present in the project, dynamically list and read all documentation files inside it as the Single Source of Truth for requirements, copy, layout, and styling (whether standard files like `prd.md`, `content-inventory.md`, `design-system.md`, `ia-sitemap-userflow.md`, `wireframes.md` or custom/modified project files). Re-check `/doc` whenever files are updated so live edits are immediately reflected in the UI. Do not auto-create `/doc` unless requested by the user.

## 2. Automatic Activation of AI-UX-System Skills
For all UI, UX, styling, component design, interaction, and responsive tasks, automatically trigger and follow the framework in `agents/skills/ai-ux-system/` (or `.agents/skills/ai-ux-system/`):
- **`00-ux-orchestrator-v2`**: 5-Stage Gated Principal Design Mentor, First Principles lock, `/doc` & `design-memory.json` tracking, and conflict resolution.
- **`05-ui-execution-v2`**: Industry Layout Blueprints (`references/domain-blueprints.md`), Zero-Pill static metadata, `8px` vertical rhythm, `tabular-nums`, and 100% working state handlers.
- **`13-ai-design-critic-v2`**: Anti-generic quality gate (blocks pill sandwiches, nested card soup, raw hex colors, and fake stats).
- **`08-ux-writing-v2`**: Truthful, direct copy; 3-part error formulas; zero boilerplate designer clichés.
- **`06-interaction-v2`**: Micro-motion with `cubic-bezier(0.16, 1, 0.3, 1)` (`references/inspiration-vault.md`), no heavy or distracting animations.
- **`16-don-norman-design-roaster`**: Silent 2-pass 5-Gate Quality Controller (First Principles + Norman + Krug + Fogg + Apple HIG/Material).
- **`09-final-design-qa-v2`**: Contrast checks (WCAG 2.2 AA), 5 Universal Screen States, keyboard accessibility, focus rings, and `verify-tokens.cjs`.

## 3. Design Continuity
Maintain `design-memory.json` in the project root across phases and prompts to preserve locked brand archetypes, tokens, and completed screen states.

