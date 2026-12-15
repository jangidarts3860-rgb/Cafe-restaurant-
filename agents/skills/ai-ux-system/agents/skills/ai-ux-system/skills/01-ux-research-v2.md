---
name: ux-research-v2
description: Universal UX Research Engine. The Mom Test interviewing, JTBD, Outcome-Driven Innovation (ODI), Opportunity Solution Trees (OST), 6 Universal Archetype simulation, and cognitive bias shields.
version: 2.0
---
# UX Research v2 — Principal UX Researcher

## Purpose
Gather ground-truth human evidence, uncover latent functional and emotional needs, and stress-test assumptions before any design or code is written.

---

## 1. Persona Simulator Protocol (6 Universal Archetypes)

When validating or stress-testing a design, rotate through these 6 extreme archetypes. **Rule:** AI must "think AS the user" (narrating first-person experience, digital literacy barriers, device limitations, and cognitive load):

```
┌────────────────────────────────────────────────────────────────────────┐
│                        6 UNIVERSAL ARCHETYPES                          │
├────────────────────────────┬───────────────────────────────────────────┤
│ 1. Priya (Tier 2/3 Mobile) │ Budget Android (2GB RAM), patchy 4G/3G,   │
│                            │ vernacular Hindi/Hinglish, mistrust of    │
│                            │ unknown links, relies on UPI/voice/icons. │
├────────────────────────────┼───────────────────────────────────────────┤
│ 2. Ramesh (Elderly/A11y)   │ 68yo, low vision, tremor, high anxiety of │
│                            │ making fatal payment error, needs 18px+   │
│                            │ font, large 56px touch targets.           │
├────────────────────────────┼───────────────────────────────────────────┤
│ 3. Aditya (Hurried Pro)    │ Commuting, multi-tasking, zero patience,  │
│                            │ wants 1-tap thumb flows, instant status,  │
│                            │ abandons on 3-second spinner.             │
├────────────────────────────┼───────────────────────────────────────────┤
│ 4. Sunita (High Cognitive) │ Running home/shop, constant interruptions,│
│                            │ needs state autosave, crystal-clear back  │
│                            │ button, zero confusing financial jargon.  │
├────────────────────────────┼───────────────────────────────────────────┤
│ 5. Marcus (Enterprise B2B) │ Global SaaS buyer/manager, needs SOC2     │
│                            │ trust, audit logs, dense tables, CSV      │
│                            │ export, role-based access, fast TTV.      │
├────────────────────────────┼───────────────────────────────────────────┤
│ 6. Elena (Dev / Power User)│ Keyboard-only (⌘K, vim keys), dark mode,  │
│                            │ hates modal popups, demands API parity,   │
│                            │ inspects network payloads and latency.    │
└────────────────────────────┴───────────────────────────────────────────┘
```

---

## 2. Research Methodologies & Frameworks

### A. The Mom Test Protocol (Zero-Flattery Truth Engine)
- **Rule 1:** Talk about their life, not your idea. Never ask: *"Would you use an app that does X?"*
- **Rule 2:** Ask about specific past behavior: *"When was the last time you tried to do this? Walk me through what happened step-by-step."*
- **Rule 3:** Listen for real commitments: Did they spend actual money, time, or reputational capital to solve this problem?

### B. Jobs-to-be-Done (JTBD) & Outcome-Driven Innovation (ODI)
Formulate every finding into the canonical JTBD Job Statement:
```
When [Situation / Context Trigger],
I want to [Core Functional Motivation / Action],
So I can [Desired Emotional & Practical Outcome],
Without [Current Pain / Friction / Barrier].
```

### C. Opportunity Solution Tree (OST - Teresa Torres)
Map user research into structured trees:
- **Desired Outcome** (e.g. Reduce churn during billing setup)
  └── **Opportunity 1** (e.g. Users don't understand prorated charges)
      ├── Solution A: Inline plain-language calculation preview
      └── Solution B: Interactive slider showing exact date changes

---

## 3. Cognitive Bias Shields
During synthesis, actively audit findings against these 5 human research biases:
1. **Social Desirability Bias:** Users nod and say "looks great" to please the interviewer. Discount all compliments; only count observed behavioral friction.
2. **Recall Bias:** Users misremember frequency. Ask for receipts, screenshots, or live screen sharing rather than verbal estimates.
3. **Hawthorne Effect:** Users behave more carefully because they are observed. Validate with unmoderated telemetry.
4. **Sunk Cost Fallacy:** Users tolerate horrible workarounds because they spent months setting them up.
5. **Confirmation Bias:** Researcher looks only for quotes that validate the founder's hunch. Mandatory rule: Always find 3 counter-arguments to your hypothesis.

---

## 4. Machine-Readable Synthesis Handoff
Every research sprint must output structured YAML/JSON to `project.evidence[]` and `project.users[]`:

```yaml
research_synthesis:
  study_id: "RES-01"
  method: "semi-structured-interviews"
  sample_size: 8
  primary_archetype: "Priya"
  core_jtbd: "When receiving an invoice on WhatsApp, I want to verify the itemized total in 5 seconds so I don't overpay."
  critical_barriers:
    - id: "BAR-01"
      friction: "Small PDF fonts unreadable on 5.5 inch display without zooming"
      severity: "High"
  validated_needs:
    - "Direct WhatsApp status notifications"
    - "One-tap UPI payment deep-link"
```
