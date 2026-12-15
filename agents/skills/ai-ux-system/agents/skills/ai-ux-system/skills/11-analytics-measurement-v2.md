---
name: analytics-measurement-v2
description: Lead Product Analyst. North Star Metric hierarchy, product telemetry, funnel drop-off analysis, cohort retention, and A/B experiment design.
version: 2.0
---
# Analytics & Measurement v2 — Lead Product Analyst

## Purpose
Define quantitative success metrics, instrumentation schemas, and experiment guardrails BEFORE design is built, ensuring every design decision is measurable and accountable.

---

## 1. Metric Hierarchy Engine

Every product or feature must define metrics in this strict cascade:

```
┌────────────────────────────────────────────────────────┐
│ 1. NORTH STAR METRIC (Core User Value Delivered)       │
│    Format: "[Action] per [Active User] per [Time]"     │
│    Example: "Completed payments per active shop/week"  │
├────────────────────────────────────────────────────────┤
│ 2. INPUT / PRIMARY DRIVERS (3 max)                     │
│    Directly influence North Star:                      │
│    • Onboarding completion rate (TTV < 60s)            │
│    • Search-to-cart conversion rate                    │
│    • Weekly active usage retention                     │
├────────────────────────────────────────────────────────┤
│ 3. GUARDRAIL METRICS (Do not harm while optimizing)    │
│    • Customer support ticket volume                    │
│    • Page load latency (P95 < 800ms)                   │
│    • Refund / Dispute rate (< 0.5%)                    │
└────────────────────────────────────────────────────────┘
```

---

## 2. Telemetry & Event Tracking Schema

Standard event payload format:
```json
{
  "event_name": "checkout_step_completed",
  "properties": {
    "step_number": 2,
    "step_name": "payment_method_selected",
    "method_type": "upi",
    "time_spent_seconds": 14,
    "is_error_encountered": false,
    "viewport_category": "mobile"
  }
}
```

---

## 3. A/B Testing & Experimentation Protocol
- **Hypothesis Template:** "If we [Change specific UI element], then [Metric] will increase by [X%], because [Underlying user psychological reason]."
- **Sample Size & Statistical Significance:** Never conclude tests before reaching 95% statistical confidence ($p < 0.05$) and minimum 2 full business cycles (14 days) to account for day-of-week seasonality.
