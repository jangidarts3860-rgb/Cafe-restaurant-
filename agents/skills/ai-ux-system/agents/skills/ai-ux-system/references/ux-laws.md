# 37 Canonical UX Laws & Psychological Heuristics Reference

> **Purpose:** Ground every layout, flow, interaction, and critique decision in empirical human factors, cognitive psychology, and motor ergonomics rather than subjective taste.

---

## 1. Perception & Visual Hierarchy Laws (Gestalt & Scannability)

| Law ID | Law Name | Core Principle | UI Execution Rule |
|---|---|---|---|
| **LAW-01** | **Law of Proximity** | Objects near each other are perceived as a unified group. | Keep label-to-input gap (`4px–8px`) strictly smaller than field-to-field gap (`16px–24px`). |
| **LAW-02** | **Law of Common Region** | Elements inside a shared boundary are perceived as grouped. | Use whitespace or a single `1px` border before adding nested cards (Single-Elevation Rule). |
| **LAW-03** | **Law of Similarity** | Visually similar elements are perceived as having the same function. | Never style static category metadata like clickable pill buttons (Zero-Pill Discipline). |
| **LAW-04** | **Von Restorff Effect (Isolation)** | When multiple similar objects are present, the one that differs is remembered and acted upon. | Enforce **1 unmistakable Primary CTA** per viewport state; demote secondary actions to ghost/outline. |
| **LAW-05** | **Figure-Ground Relationship** | The human eye separates foreground focal objects from background canvas. | Maintain distinct luminance steps between Canvas (`--bg-canvas`), Surface (`--bg-surface`), and Elevated Modals. |
| **LAW-06** | **Law of Continuity** | The eye follows smooth continuous lines and alignment axes. | Align left edges of headings, body copy, tables, and CTAs to a strict vertical grid line. |
| **LAW-07** | **Law of Closure** | The mind completes incomplete shapes automatically. | Show partial edge of the next card (`24px` peek) in horizontal mobile carousels to signify scrollability. |
| **LAW-08** | **Law of Prägnanz (Simplicity)** | People interpret ambiguous or complex visuals in the simplest form possible. | Strip decorative borders, multi-colored badges, and background noise around dense data. |
| **LAW-09** | **Focal Point Principle** | Whatever stands out visually captures attention first. | Anchor every screen with 1 dominant focal anchor (Hero Typographic Statement, Live Canvas, or North Star KPI). |
| **LAW-10** | **Serial Position Effect** | Users best remember the first (Primacy) and last (Recency) items in a sequence. | Place core navigation items at the far-left/first and primary conversion/profile actions at the far-right/last. |

---

## 2. Cognitive Load & Decision Architecture Laws

| Law ID | Law Name | Core Principle | UI Execution Rule |
|---|---|---|---|
| **LAW-11** | **Hick's Law** | Decision time increases logarithmically with the number and complexity of choices: $RT = a + b \log_2(n + 1)$. | Limit top-level navigation to $\le 5$ items; limit pricing tiers to $\le 3$ columns; progressive disclosure for advanced filters. |
| **LAW-12** | **Miller's Law** | Working memory holds $7 \pm 2$ (practically $4–5$) chunks of information at once. | Chunk phone numbers, credit cards (`4444 4444`), OTP codes, and dashboard metric cards into groups of 3–4. |
| **LAW-13** | **Cognitive Load Theory** | Total mental effort is split into Intrinsic (task difficulty) and Extraneous (confusing UI clutter) load. | Eliminate extraneous load: remove redundant icons, filler copy, and decorative pill badges. |
| **LAW-14** | **Tesler's Law (Conservation of Complexity)** | Every system has irreducible complexity; either the system handles it or the user suffers it. | Absorb complexity in code: auto-detect card brand from BIN, auto-fill city/state from PIN/ZIP code, auto-format dates. |
| **LAW-15** | **Jakob's Law** | Users spend most of their time on other products and expect your UI to work like familiar conventions. | Keep search (`⌘K`), cart (top-right), back button (top-left), and settings in standard spatial locations. |
| **LAW-16** | **Progressive Disclosure** | Show only essential options first; reveal advanced parameters on demand. | Hide advanced configuration behind clean accordions, drawers, or `"Advanced Settings"` toggles. |
| **LAW-17** | **Paradox of Choice** | Too many options cause decision paralysis and buyer remorse. | Curate a single `"Recommended"` default plan or preset so users can proceed in 1 tap. |
| **LAW-18** | **Recognition Over Recall** | Recognizing visible options is vastly easier than recalling commands from memory. | Show recent searches, autocomplete suggestions, and visible keyboard shortcut hints (`⌘K`, `Esc`). |

---

## 3. Motor Ergonomics, Speed & Interaction Physics Laws

| Law ID | Law Name | Core Principle | UI Execution Rule |
|---|---|---|---|
| **LAW-19** | **Fitts's Law** | Time to acquire a target is a function of distance and target size: $T = a + b \log_2(1 + D/W)$. | Enforce `min-h-[44px] min-w-[44px]` touch targets (`48dp` Android) and place primary actions in the mobile bottom thumb zone. |
| **LAW-20** | **Doherty Threshold** | Productivity soars when computer and user interact at `< 400ms` latency. | Trigger tactile press (`scale-[0.98]`) in `< 100ms`, optimistic UI updates immediately, and layout-matched `Skeleton` loaders for async fetches. |
| **LAW-21** | **Steering Law** | Navigating through a narrow tunnel (nested hover dropdowns) is slow and error-prone. | Avoid multi-level hover flyout menus; use click-triggered popovers or generous diagonal hit-cones. |
| **LAW-22** | **Weber's Law (Just Noticeable Difference)** | Small visual shifts are unnoticed unless proportional to the stimulus. | Use deliberate typographic contrast jumps (`12px` metadata vs `24px–36px` headings) instead of timid `14px` vs `15px` steps. |
| **LAW-23** | **Parkinson's Law** | A task expands to fill the time or space allotted to it. | Keep forms concise and single-column; multi-step wizards should show clear progress (`Step 1 of 3`). |

---

## 4. Behavioral, Trust & Emotion Laws

| Law ID | Law Name | Core Principle | UI Execution Rule |
|---|---|---|---|
| **LAW-24** | **BJ Fogg Behavior Model ($B = MAT$)** | Behavior occurs when Motivation, Ability, and a Trigger converge simultaneously. | Increase **Ability** by stripping unnecessary form fields; place the CTA **Trigger** right next to high-motivation value proof. |
| **LAW-25** | **Aesthetic-Usability Effect** | Users perceive visually refined interfaces as more trustworthy and easier to use. | Apply `8px` spatial rhythm, `1px` specular borders, optical inner radius math, and curated font pairings. |
| **LAW-26** | **Peak-End Rule** | People judge an experience largely by how they felt at its peak and at its end. | Make completion/success states memorable, reassuring, and immediately useful (clear receipt ID + next step). |
| **LAW-27** | **Zeigarnik Effect** | Incomplete tasks stay active in memory longer than completed ones. | Show clear onboarding checklists (`2 of 4 completed`) with an immediate next micro-action. |
| **LAW-28** | **Goal-Gradient Effect** | Users accelerate effort as they get closer to completing a goal. | Pre-credit onboarding progress bars with the initial signup step already marked complete (`25%`). |
| **LAW-29** | **Endowment Effect** | Users value things more once they feel ownership over them. | Let users customize or create a real draft/workspace before asking for account upgrades. |
| **LAW-30** | **Postel's Law (Robustness Principle)** | Be conservative in what you send, and liberal in what you accept from users. | Accept phone numbers, currency inputs, and dates with or without spaces, dashes, or country prefixes. |
| **LAW-31** | **Poka-Yoke (Mistake Proofing)** | Design constraints so errors are impossible to commit in the first place. | Disable invalid calendar dates in pickers; require confirmation before destructive delete actions. |
| **LAW-32** | **Default Effect** | Users overwhelmingly stick with pre-selected default options. | Pre-select the safest, most common option (e.g., standard shipping, recommended billing cycle). |
| **LAW-33** | **Labor Illusion** | Users trust high-stakes results (security checks, financial audits) more when they see brief, transparent verification steps. | Show real step-by-step verification statuses (`Verifying schema...`, `Checking contrast...`) rather than an opaque spinner. |

---

## 5. System Architecture & Resilience Laws

| Law ID | Law Name | Core Principle | UI Execution Rule |
|---|---|---|---|
| **LAW-34** | **Conway's Law** | Interfaces mirror a company's internal org chart unless intentionally unified. | Organize navigation around the **user's mental model and jobs-to-be-done**, never around internal backend microservices. |
| **LAW-35** | **Gall's Law** | Every working complex system evolved from a simple system that worked first. | Nail the core Happy Path in $\le 3$ taps before adding secondary filters or settings. |
| **LAW-36** | **Hyrum's Law** | Users will rely on every observable behavior of your interface. | Keep keyboard shortcuts (`Esc`, `Enter`, `⌘K`) and destructive action placements consistent across every screen. |
| **LAW-37** | **Occam's Razor** | Among competing designs that solve the same problem, the one with the fewest assumptions and visual moving parts wins. | If a border, badge, card wrapper, or step can be removed without losing meaning, remove it. |
