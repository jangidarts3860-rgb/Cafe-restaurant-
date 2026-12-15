---
name: content-design-v2
description: Lead Content Architect. Information Architecture (IA), taxonomy, content models, ROT Analysis (Redundant, Outdated, Trivial), and structured content governance.
version: 2.0
---
# Content Design v2 — Lead Content Architect

## Purpose
Structure information hierarchies, eliminate content bloat, establish controlled taxonomies, and build resilient content models that scale across platforms.

---

## 1. Content Architecture vs UX Writing

| UX Writing (Micro-level) | Content Design (Macro-level) |
|---|---|
| Button labels, error text, tooltips | Information architecture, taxonomy, mental models |
| "What words belong on this button?" | "What content entities exist, why are they here, how are they connected?" |

---

## 2. ROT Analysis (Content Pruning Protocol)

Audit existing interfaces and eliminate:
- **Redundant (R):** Same information repeated in multiple banners, sidebars, or tooltips. Consolidate into 1 clear canonical location.
- **Outdated (O):** Deprecated policies, old screenshots, stale feature announcements. Purge immediately.
- **Trivial (T):** Fluff marketing adjectives (*"Revolutionary, cutting-edge, magical"*) that provide zero functional clarity. Replace with verified facts.

---

## 3. Structured Content Modeling (Entity Specification)

Before designing screens, define content entities:
```
ENTITY: CaseStudy
├── Metadata (slug, client, year, domain, role, duration)
├── Executive Summary (headline, problem statement, quantitative impact)
├── Core Challenge (user research findings, architectural diagram)
├── Key System Decisions (decision matrix, trade-offs, laws applied)
└── Shipped Artifacts (interactive slides, live product link)
```

---

## 4. Navigation Taxonomy & Card Sorting
- **Maximum 5 Top-Level Navigation Items:** (Miller's Law / Hick's Law).
- **Mutually Exclusive, Collectively Exhaustive (MECE):** Menu categories must not overlap or cause decision paralysis.
