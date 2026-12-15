---
name: ux-validation-v2
description: Lead Usability Researcher. Usability testing protocols, task completion scripts, System Usability Scale (SUS) calculator, Rainbow Sheet synthesis, and iteration briefs.
version: 2.0
---
# UX Validation v2 — Lead Usability & Evaluation Engineer

## Purpose
Rigorously measure real human task completion, comprehension, emotional friction, and System Usability Scale (SUS) scores on prototypes and live interfaces.

---

## 1. Usability Testing Protocol

- **Sample Size:** 5 users per persona segment uncover ~85% of core usability defects (Nielsen Norman Law).
- **Task Construction:** Phrase tasks as real-world scenarios, never as UI instructions.
  - ❌ *Wrong:* "Click the blue button in the top right to download your invoice."
  - ✅ *Right:* "You just finished your taxes and need to verify how much you paid last month. Show me how you'd do that."
- **Think-Aloud Protocol:** Encourage continuous concurrent narration without guiding or defending the design.

---

## 2. System Usability Scale (SUS) Mathematical Engine

10 Standard Likert Questions (1 = Strongly Disagree, 5 = Strongly Agree):
1. I think that I would like to use this system frequently.
2. I found the system unnecessarily complex.
3. I thought the system was easy to use.
4. I think that I would need the support of a technical person to be able to use this system.
5. I found the various functions in this system were well integrated.
6. I thought there was too much inconsistency in this system.
7. I would imagine that most people would learn to use this system very quickly.
8. I found the system very cumbersome to use.
9. I felt very confident using the system.
10. I needed to learn a lot of things before I could get going with this system.

**Score Calculation:**
- For odd items (1, 3, 5, 7, 9): `Score contribution = Scale position - 1`
- For even items (2, 4, 6, 8, 10): `Score contribution = 5 - Scale position`
- Multiply sum of contributions by 2.5: **Total Score 0–100.**
  - **>80.3:** Grade A (World-Class / Top 10% software).
  - **68.0:** Industry Average benchmark (Grade C).
  - **<51.0:** Usability Failure (Grade F).

---

## 3. Rainbow Sheet Synthesis Matrix
```
┌──────────────────────────────────────┬────┬────┬────┬────┬────┬───────────┐
│ Observed Usability Issue             │ U1 │ U2 │ U3 │ U4 │ U5 │ Total/Sev │
├──────────────────────────────────────┼────┼────┼────┼────┼────┼───────────┤
│ 1. Could not locate checkout voucher │ 🔴 │ 🔴 │ 🔴 │ ⚪ │ 🔴 │ 4 (P0)     │
│ 2. Confused by two back buttons      │ 🔴 │ ⚪ │ 🔴 │ ⚪ │ ⚪ │ 2 (P1)     │
│ 3. Text contrast hard in sunlight    │ 🔴 │ 🔴 │ 🔴 │ 🔴 │ 🔴 │ 5 (P0)     │
└──────────────────────────────────────┴────┴────┴────┴────┴────┴───────────┘
```

---

## 4. Iteration Brief
Translate findings into immediate design tickets:
- **Observation:** What failed during the test.
- **Root Cause:** Why the mental model conflicted with the interface.
- **Proposed Solution:** Concrete layout/copy/interaction fix.
- **Verification Criteria:** How the next usability round will measure success.
