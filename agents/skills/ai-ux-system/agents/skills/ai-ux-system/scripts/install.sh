#!/usr/bin/env bash
set -euo pipefail

echo "Installing AI-UX-System (17-Skill Principal Product Design & Frontend System)..."

REPO_URL="${AI_UX_SYSTEM_REPO:-https://github.com/jangidarts3860-rgb/ai-ux-system.git}"

# Determine installation path (.agents/skills/ai-ux-system or agents/skills/ai-ux-system)
TARGET_DIR=".agents/skills/ai-ux-system"
if [ -d "agents/skills/ai-ux-system" ]; then
  TARGET_DIR="agents/skills/ai-ux-system"
elif [ -d "agents" ]; then
  TARGET_DIR="agents/skills/ai-ux-system"
fi

mkdir -p "$TARGET_DIR"

# If running outside the repository and SKILL.md is not present locally, clone or copy files
if [ ! -f "$TARGET_DIR/SKILL.md" ]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-.}")" 2>/dev/null && pwd || true)"
  SOURCE_ROOT="$(cd "$SCRIPT_DIR/.." 2>/dev/null && pwd || true)"

  if [ -n "$SOURCE_ROOT" ] && [ -f "$SOURCE_ROOT/SKILL.md" ]; then
    cp -R "$SOURCE_ROOT/"* "$TARGET_DIR/"
  elif [ -n "$REPO_URL" ]; then
    TMP_DIR="$(mktemp -d)"
    if git clone --depth 1 "$REPO_URL" "$TMP_DIR" >/dev/null 2>&1; then
      if [ -d "$TMP_DIR/agents/skills/ai-ux-system" ]; then
        cp -R "$TMP_DIR/agents/skills/ai-ux-system/"* "$TARGET_DIR/"
      else
        cp -R "$TMP_DIR/"* "$TARGET_DIR/"
      fi
      rm -rf "$TMP_DIR"
    else
      rm -rf "$TMP_DIR"
      echo "Could not clone repository automatically. Ensure skill files are placed in $TARGET_DIR."
    fi
  fi
fi

# Ensure AGENTS.md exists in the target project so any AI agent automatically discovers and triggers the skill
if [ ! -f "AGENTS.md" ]; then
  cat << 'EOF' > AGENTS.md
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
EOF
fi

# Inject lint:ux and eval:ux scripts into package.json if present
if [ -f "package.json" ]; then
  TARGET_DIR_ENV="$TARGET_DIR" node -e '
    const fs = require("fs");
    const targetDir = process.env.TARGET_DIR_ENV || "agents/skills/ai-ux-system";
    try {
      const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
      pkg.scripts = pkg.scripts || {};
      pkg.scripts["lint:ux"] = `node ${targetDir}/scripts/verify-tokens.cjs ./src && node ${targetDir}/scripts/verify-tokens.cjs ./${targetDir}/resources/primitives`;
      pkg.scripts["eval:ux"] = `node ${targetDir}/evals/benchmark-runner.cjs`;
      fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
    } catch (err) {
      process.exit(1);
    }
  '
fi

# Run silent integrity check
if [ -f "$TARGET_DIR/evals/benchmark-runner.cjs" ]; then
  node "$TARGET_DIR/evals/benchmark-runner.cjs" >/dev/null 2>&1
fi

echo "AI-UX-System installed in $TARGET_DIR and ready for all AI agents."


