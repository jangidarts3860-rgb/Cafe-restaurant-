---
name: product-patterns-v2
description: Product Pattern Library. Industry battle-tested architectural flows for AI-Native Interfaces, B2B SaaS & DevTools, FinTech, E-Commerce & Marketplaces, Food Delivery, and Growth/Monetization funnels.
version: 2.0
---
# Product Patterns v2 — Industry Battle-Tested Patterns

## Purpose
Apply proven, high-converting product architectures without reinventing the wheel. Grounded in 100+ top product analyses (Linear, Stripe, Apple, OpenAI, PhonePe).

---

## 1. AI-Native & Generative UI Patterns

- **Streaming Response Architecture:** Render tokens with constant scroll-anchor; show blinking cursor during generation; provide instant "Stop Generating" CTA.
- **Interactive Citations:** Numbered inline badges `[1]` with hover cards showing source title, author, confidence score, and external link.
- **Collapsible Reasoning / Thought Traces:** Display background reasoning in a muted accordion (`bg-white/[0.02]` border `border-white/5`), allowing power users to inspect logic without cluttering main answers.
- **Diff / Version Comparison Views:** Side-by-side or inline green/red diffs for code, copy, and layout edits.

---

## 2. B2B SaaS & Developer Tool Patterns

- **Command Palette (`⌘K` / `Ctrl+K`):** Global quick-action modal with fuzzy search, recent history, keyboard shortcuts, and categorized groups.
- **Master-Detail Split Pane:** Left pane resizable list (with search & filters) + Right pane full detail view with instant keyboard arrow navigation (`↑`/`↓`).
- **Dense Data Grids:** Tabular figures (`tabular-nums`), column reordering, multi-column sorting, sticky headers, inline quick-edit, and CSV export.
- **Keyboard-First Hotkeys:** Visual key hints (`E` to archive, `R` to reply, `Cmd+Enter` to submit) to accelerate power-user workflows.

---

## 3. FinTech & High-Trust Payments Patterns

- **Progressive KYC Flow:** One question per step; auto-read OTP with manual fallback; clear RBI/regulatory trust badges.
- **UPI Deep-Linking (India Context):** Direct intent links (`gpay://`, `phonepe://`, `paytm://`) with fallback to Dynamic QR code on desktop or sheet on mobile.
- **Explicit Fee Transparency:** Detailed itemized bill breakdown showing exact platform fee, GST, and total before payment CTA.

---

## 4. E-Commerce & Growth Conversion Patterns

- **Sticky Mobile Conversion Rail:** Fixed bottom bar on product pages with price, variant selector preview, and full-width "Buy Now" CTA.
- **1-Click Checkout Drawer:** Slide-over sheet that skips cart for returning authenticated users.
- **Reverse Trial Onboarding:** Provide full Pro feature access for 14 days without requiring credit card upfront, converting users when habits are formed.
