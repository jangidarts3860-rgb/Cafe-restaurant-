# UX Research Methods Reference

## Choose method by decision
- Discover unmet needs: contextual inquiry, interviews, diary study
- Understand language and mental models: interviews, open card sorting
- Validate information architecture: closed card sort, tree test
- Validate task completion: moderated or unmoderated usability test
- Test first impression/comprehension: five-second test
- Measure prevalence or satisfaction: survey with appropriate sampling
- Compare alternatives: controlled preference test or experiment
- Diagnose live behavior: analytics, funnels, session evidence, support logs
- Validate accessibility: expert review plus users of relevant assistive technologies

No method proves everything. State what the selected method can and cannot establish.

## Research brief
Define decision, primary question, current evidence, target behavior, participant criteria, method, sample rationale, ethics, timeline, analysis, limitations, and success criteria.

## Participant selection
Recruit based on behavior and context required by the research question. Include appropriate range of experience, device, language, accessibility needs, and environment. Do not use demographic stereotypes as substitutes for behavior.

Qualitative sample size depends on segment diversity, study scope, and saturation. Quantitative sample size requires statistical planning. Five users can reveal useful issues but do not establish prevalence.

## Interview principles
Ask about recent real behavior: "Tell me about the last time..." Avoid leading, hypothetical, binary, and approval-seeking questions. Probe sequence: action, context, expectation, workaround, consequence, and evidence.

## Usability tasks
Use realistic scenarios without naming the target control. Define success, partial success, failure, critical error, assistance, expected path, alternate valid path, and stopping condition before testing.

## Metrics
Record unassisted success, assisted success, failure, errors, time on task, confidence, comprehension, path, and intervention. SUS measures perceived usability at a system level; it does not diagnose individual UI problems.

## Analysis
Separate observation from interpretation. Cluster evidence, examine contradictions, assess severity and task impact, and attach confidence. Frequency alone does not determine priority. A single safety or money-loss failure may be critical.

## Evidence record
```yaml
id: E-01
source:
date:
participant_or_dataset:
observation:
interpretation:
confidence: high | medium | low
limitations:
```

## Ethics
Get informed consent, disclose recording, minimize data, redact PII, secure files, define retention/deletion, allow withdrawal, and avoid collecting sensitive financial information unless essential and protected.

## India context
Offer the participant's preferred language, account for shared devices and variable networks when relevant, and avoid assuming behavior from city tier. UPI incentives may be suitable only with consent and safe handling.

## Reporting
Provide decision, method, participants, limitations, task results, evidence-backed findings, what worked, unresolved questions, recommendations, and retest criteria. Label personas without direct evidence as proto-personas.

## Supplemental Guidance (Context-based Options)
From legacy systems: Any specific numerical targets for research (e.g., "always survey 20 users" or "5 interviews minimum") should be treated as context-based options. Actual sample sizes should be determined by statistical need and saturation, not rigidly enforced.

---

## Jobs-To-Be-Done (JTBD) Forces of Progress Model

People don't buy products; they "hire" them to make progress in specific circumstances. Every decision to adopt a new design is governed by 4 competing psychological forces:

```
           [PUSH of Current Situation]       [PULL of New Solution]
           (Frustrations, Pain Points)       (Hope, Attractive Features)
                      │                                   │
                      ▼                                   ▼
             ═══════════════════════════════════════════════════
                                 [DECISION POINT]
             ═══════════════════════════════════════════════════
                      ▲                                   ▲
                      │                                   │
           [ANXIETY of New Solution]         [INERTIA of Existing Habit]
           (Fear of failure, risk)           (Comfort with current way)
```

### 1. The 4 Forces Equations
- **Switching Occurs When:** `(Push + Pull) > (Anxiety + Inertia)`
- **UX Strategy:**
  - Amplify **Push**: Remind users how much time/money they waste on manual workarounds.
  - Clarify **Pull**: Show high-fidelity previews of the finished result with zero effort.
  - Decrease **Anxiety**: Provide free trials, money-back guarantees, data export, and clear undo options.
  - Break **Inertia**: Offer 1-click import from legacy tools (e.g., "Import from Excel / Notion in 10 seconds").

### 2. Canonical Job Story Syntax
Never write vague personas ("As a busy mom, I want a calendar..."). Use actionable Job Stories:
```
When [situation / trigger],
I want to [motivation / action],
So I can [functional, emotional, or social outcome].
```
*Example:*
> **When** I am traveling through an airport with spotty 4G and carrying heavy luggage,  
> **I want to** pull up my boarding pass with a single lock-screen tap,  
> **So I can** pass through the security gate quickly without holding up the queue or feeling panicked.

---

## Continuous Discovery Habits (Teresa Torres Framework)

Research is not a one-time waterfall phase before building. Elite product teams run weekly continuous discovery:

### 1. The Weekly Cadence
- **Rule:** Conduct at least **one 30-minute discovery interview every single week**.
- **Focus:** Explore past customer stories, unearth unmet opportunities, and validate prototypes continuously before committing to code.

### 2. Opportunity Solution Tree (OST)
Structure discovery findings hierarchically to prevent building useless features:
```
[Clear Desired Business Outcome] (e.g., Increase 30-day retention by 15%)
            │
  ┌─────────┴─────────┐
  ▼                   ▼
[Opportunity A]     [Opportunity B]
"Users struggle to   "Users forget to
find recent files"   log daily expenses"
  │                   │
  ├─► [Solution 1]    ├─► [Solution 3]
  └─► [Solution 2]    └─► [Solution 4]
        │
        └─► [Assumption Test] (Validate in 48h before coding)
```

---

## The 5-Second Test Operational Protocol

Use the 5-second test to measure first-impression clarity, visual hierarchy, and value proposition comprehension:

### 1. Test Execution Protocol
1. **Screen Flash:** Display the high-fidelity mock/landing page for **exactly 5.0 seconds**.
2. **Screen Removal:** Immediately replace the screen with a blank slate.
3. **Prompt 3 Core Questions:**
   - *Question 1 (Value Proposition):* "What does this company or product do?"
   - *Question 2 (Primary Action):* "What was the main action you could take on this page?"
   - *Question 3 (Audience Fit):* "Who do you think this product is designed for?"

### 2. Quantitative Scoring Benchmarks
- **≥ 80% Accurate Recall:** Passed. The visual hierarchy, primary headline, and CTA are unmistakable.
- **60% – 79% Accurate Recall:** Warning. Secondary elements or visual noise are competing with the primary value proposition.
- **< 60% Accurate Recall:** Failed. Complete redesign of the hero section required. The headline is too abstract or the CTA lacks visual contrast.

---

## Card Sorting & Tree Testing Quantitative Benchmarks

Validate Information Architecture (IA) before designing navigation menus:

| Method | Type | Primary Purpose | Quantitative Passing Benchmark |
|---|---|---|---|
| **Open Card Sort** | Generative | Discover users' mental models, natural category groupings, and naming vocabulary. | Cluster analysis agreement ≥ 65% across participants. |
| **Closed Card Sort** | Evaluative | Test whether users understand predetermined category buckets. | Placement accuracy ≥ 80% in expected parent category. |
| **Tree Testing** | Evaluative | Test text-only navigation structure without visual styling or layout distractions. | **Task Success Rate ≥ 80%**<br>**Directness Rate ≥ 75%** (users found item without backtracking). |

---

## Unbiased Usability Task Writing Protocols

How you phrase usability tasks dictates whether you get truthful observations or false confirmations:

### 1. The Prescriptive Trap (Bad vs. Good)
- ❌ **Biased / Prescriptive (Never do this):**  
  *"Click on the blue filter button on the top right and filter hotels under ₹3,000."*  
  *(Flaw: You told the user where the button is, what color it is, and what UI steps to take. You tested their reading ability, not your UI).*
-  **Unbiased / Goal-Directed (Always do this):**  
  *"You are planning a weekend trip to Pune on a strict budget of ₹3,000 per night. Find an accommodation that fits your budget and verify if it offers free Wi-Fi."*  
  *(Benefit: The user must navigate the interface using their own mental model. You can observe where they search first, whether they spot filters, and if prices are clear).*

### 2. Pre-Test Neutrality Script
Always read this standard opening to eliminate user anxiety:
> *"We are testing the product, not you. There are no right or wrong answers. If you get confused or stuck, that is the product's fault, not yours, and discovering that helps us fix it. Please think out loud as you go."*