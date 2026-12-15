# AI-UX-System — 17-Skill Principal Product Design Mentor & 5-Gate Quality Controller

A self-routing 17-skill product design and frontend engineering system (`agents/skills/ai-ux-system/`) that transforms any AI coding agent (Claude Code, Cursor, Windsurf, Antigravity, Gemini CLI, GitHub Copilot, Codex) into a coordinated UX product team, Principal Design Architect, and 5-Gate Quality Controller.

---

## Quick Install (For Any Project or AI Agent)

### Option 1: One-Line Auto-Installer (Recommended)
Run this in the root of any project to install `.agents/skills/ai-ux-system`, configure `AGENTS.md` auto-discovery, and wire `lint:ux` / `eval:ux`:
```bash
curl -fsSL https://raw.githubusercontent.com/jangidarts3860-rgb/ai-ux-system/main/scripts/install.sh | bash
```

### Option 2: Direct Git Clone into `.agents/skills/`
```bash
git clone https://github.com/jangidarts3860-rgb/ai-ux-system.git .agents/skills/ai-ux-system
bash .agents/skills/ai-ux-system/scripts/install.sh
```

### Option 3: Agent Skill CLI (`npx skills`)
```bash
npx skills add jangidarts3860-rgb/ai-ux-system
```

---

## How Any AI Agent Understands & Uses This Skill Automatically

Once installed in a project, the AI agent does **not** need the user to name individual skills or run manual checks:
1. **Entry Point (`SKILL.md` & `AGENTS.md`):** The AI agent reads `SKILL.md` first, which contains the **Auto-Trigger Map** (mapping user intent in English or Hinglish to exact skill pipelines and domain references).
2. **Dynamic `/doc` Discovery & Live Change Sync:** If the project contains a `/doc` (or `/docs`) folder—whether standard files (`prd.md`, `design-system.md`, `wireframes.md`, `content-inventory.md`, `ia-sitemap-userflow.md`) or custom files—the agent dynamically reads all files inside `/doc` and immediately re-syncs whenever any `/doc` file is edited.
3. **5-Gate Principal Product Design Workflow (`00-ux-orchestrator-v2.md`):**
   - **GATE 1 (First Principles & Problem Framing):** Strips away assumptions and locks core user truths.
   - **GATE 2 (Strategy, IA & Flows):** Maps information architecture and edge-case flows.
   - **GATE 3 (Brand Archetype & Token Lock):** Locks one of the 16 Brand Archetypes (`references/16-brand-archetypes.md`), semantic design tokens (`references/design-tokens.md`), and persists them in `design-memory.json`.
   - **GATE 4 (Domain Blueprint & UI Execution):** Builds production UI using industry layouts (`references/domain-blueprints.md`), Zero-Pill static metadata, `8px` spatial grid, `tabular-nums`, and 100% working state handlers.
   - **GATE 5 (2-Pass Silent Critique & Token Linter):** Runs `13-ai-design-critic-v2`, `16-don-norman-design-roaster`, `09-final-design-qa-v2`, and `scripts/verify-tokens.cjs` before delivering code.

---

## Package Architecture

1. **17 Specialized Skills (`skills/`):**
   - `00-ux-orchestrator-v2.md`: Principal Product Design Mentor & 5-Stage Gated Workflow (`GATE 1` to `GATE 5`), First Principles Problem Framing, Dynamic `/doc` Discovery & Live Change Sync, and Cross-Skill Conflict Resolution.
   - `01-ux-research-v2.md`: User research, evidence synthesis, personas, and journey maps.
   - `02-product-strategy-v2.md`: Product scope, MVP definition, IA, user flows, and outcome metrics.
   - `03-ux-audit-v2.md`: Heuristic evaluation, safety, accessibility, and consistency audits.
   - `04-design-system-v2.md`: Semantic color/spacing/typography tokens, component architecture, and governance.
   - `05-ui-execution-v2.md`: `/doc` execution, industry domain blueprints, Zero-Pill craft, and 5 universal screen states.
   - `06-interaction-v2.md`: Physics-aligned micro-motion (`cubic-bezier(0.16, 1, 0.3, 1)`), gestures, and transitions.
   - `07-ux-validation-v2.md`: Usability testing, comprehension checks, and accessibility validation.
   - `08-ux-writing-v2.md`: Truthful microcopy, 3-part error formulas, empty state formulas, and anti-cliché rules.
   - `09-final-design-qa-v2.md`: Final WCAG 2.2 AA contrast, keyboard navigation, and truthfulness gate.
   - `10-technical-feasibility-v2.md`: Technical capability verification and state/API realism.
   - `11-analytics-measurement-v2.md`: Event taxonomy, funnel tracking, and experiment design.
   - `12-content-design-v2.md`: Information hierarchy, terminology consistency, and content modeling.
   - `13-ai-design-critic-v2.md`: Anti-generic AI slop gate (blocks pill sandwiches, nested card soup, raw hex colors, fake stats).
   - `14-product-patterns-v2.md`: Navigation, onboarding, trust/safety, privacy/consent, and conversion flows.
   - `15-ui-patterns-v2.md`: Responsive tables, command menus (`Cmd+K`), forms/auth, search/filters, and data visualization.
   - `16-don-norman-design-roaster.md`: 2-Pass Silent Quality Controller combining Elon Musk First Principles, Don Norman 7 Fundamental Principles, Steve Krug Trunk Test & Cognitive Load rules, BJ Fogg Behavior Model (`B = M × A × P`), and Apple HIG / Material 3 standards.

2. **20 Canonical References + 17 Brand Pattern Breakdowns (`references/`):**
   - `ux-laws.md` (37 UX laws), `ux-audit-checklist.md`, `laws-by-screen.md`, `design-tokens.md`, `domain-blueprints.md`, `16-brand-archetypes.md`, `inspiration-vault.md`, `accessibility.md`, `platform-ios.md`, `platform-android.md`, `platform-specific.md`, `indian-patterns.md`, `fintech.md`, `components.md`, `motion.md`, `ux-writing.md`, `research-methods.md`, `product-strategy.md`, `debugging.md`, and `brand-patterns/` (17 brand breakdowns).

3. **8 Production-Ready Accessible UI Primitives (`resources/primitives/`):**
   - `Button.tsx`, `Card.tsx`, `Dialog.tsx`, `Input.tsx`, `MotionContainer.tsx`, `Skeleton.tsx`, `StatusBadge.tsx`, and `Toast.tsx`.

4. **Automated Token, Copy & Structural Linter + Evals (`scripts/` & `evals/`):**
   - `scripts/verify-tokens.cjs`: Dynamically syncs with project `/doc` files and `design-memory.json` (if present), audits source and primitive files for unapproved raw hex colors, banned AI clichés/placeholder copy, static pill-sandwich anti-patterns, missing `alt` attributes, and unsafe z-index values (supports `--fix`).
   - `evals/benchmark-runner.cjs`: Verifies file integrity across all 17 skills, 20 references, 17 brand patterns, and 8 primitives, and evaluates against 6 real-world industry benchmarks.

---

## Verification Commands

```bash
# Run Token, Copy & Accessibility Gate Linter
npm run lint:ux

# Run 17-Skill Integrity & Benchmark Suite
npm run eval:ux
```


