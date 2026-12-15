# Fintech UX and Trust Reference

## First principle
Financial UX must be truthful, precise, reversible where possible, and technically feasible. Never let visual confidence imply a guarantee the product cannot provide.

## Capability language
Distinguish clearly:
- Detected: the system noticed a signal.
- Flagged: the system recommends review.
- Verified: defined checks passed at a stated time.
- Authorized: user or institution approved an action.
- Processed: the product or partner executed it.
- Protected/guaranteed: use only when contractually and technically true.

Do not say "RBI certified," "bank grade," "AI guaranteed," "blocked," "cancelled," or "works offline" without verified scope and authorization.

## Money clarity
- Show exact amount, currency, payer, payee, account, fees, schedule, and timestamp before confirmation.
- Use one canonical data source so amounts and statuses match across screens.
- Separate available balance, due amount, projected cost, savings, and historical spend.
- Format Indian currency correctly and localize dates/times.

## Transaction states
Design distinct states for draft, authentication required, processing, pending, successful, failed, reversed/refunded, expired, and duplicated request. Explain whether money moved, what happens next, expected time, and support path.

## Error prevention and recovery
- Prevent duplicate taps and stale confirmations.
- Confirm high-impact, unusual, or irreversible actions based on risk, not an arbitrary universal amount.
- Preserve context after failure.
- State "Your money was not debited" only when verified.
- Provide dispute, report, retry, cancel, and support routes when applicable.

## Trust and consent
- Explain why data or permission is needed, what is collected, who receives it, duration, revocation, and consequences of denial.
- Use bank, regulator, certification, and partner marks only with permission and correct wording.
- Avoid generic lock icons as proof of security.
- Show consent receipts and revocation status for connected financial data.

## AI and risk scores
A risk score must expose factors, timestamp, confidence/limitations, and a "Why this result?" explanation. Do not present probabilistic output as certainty. Give a safe next action and escalation route.

## India-specific checks
Verify current RBI, NPCI, Account Aggregator, DPDP, app-store, SMS/call-log, and cybercrime-reporting requirements from official sources. Account Aggregators are RBI-regulated entities; a normal product is not automatically RBI certified. Helpline and reporting information must be verified and kept current.

## Offline behavior
Local viewing, local lock, cached guidance, or queued requests may work offline. Remote bank/card/mandate actions require connectivity unless a verified channel says otherwise. Show queued, sent, acknowledged, and failed states separately.

## Validation
Test comprehension, not just completion. Ask users what happened to their money/data, what the app guaranteed, and what they should do next.

## Supplemental Guidance (Context-based Options)
From legacy systems: Any absolute thresholds (e.g., "confirm all transactions > ₹500") should be treated as context-based options rather than rigid rules. Risk logic should be adjusted per project and regulatory requirement.

---

## Indian Rupee (₹) Optical Typography & Currency Math

Financial amounts are high-anxiety data points. Formatting must remove ambiguity instantly:

### 1. Lakh & Crore Grouping System
Never format Indian Rupees using standard Western million/billion groupings:
- **Correct (Indian System):** `₹1,23,456.78` | `₹12,34,567.00` | `₹1,23,45,678.50`
  - Pattern: First comma after 3 digits from right, subsequent commas after every 2 digits.
- **Incorrect (Western System):** `₹123,456.78` | `₹1,234,567.00` | `₹12,345,678.50`

### 2. Typographic Hierarchy for Financial Balances
```html
<!-- Hero Balance Display: Symbol optical size 80%, Main Amount bold, Paisa muted 65% -->
<div class="flex items-baseline font-mono">
  <span class="text-2xl font-medium text-neutral-400 mr-1 select-none">₹</span>
  <span class="text-4xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">1,24,500</span>
  <span class="text-xl font-normal text-neutral-400 dark:text-neutral-500 ml-0.5">.50</span>
</div>
```
- **The Currency Symbol (`₹`):** Set at 75%–85% of the integer font size. Optically align to the cap-height of numbers.
- **Paisa Decimals:** If `.00`, either omit in high-level dashboards or mute color (`text-neutral-400`) at 60%–70% size. Never display equal visual weight for decimals on large summary cards to prevent misreading.
- **Negative Balances & Debits:** Never rely on red color alone. Always prefix with a minus sign or explicit label: `-₹450.00` or `Debited ₹450.00`. For positive credits: `+₹1,200.00` with neutral or green tint.

---

## The 3 Payment Failure Archetypes & Action Triage

A generic red "Payment Failed" modal destroys user trust and drives panicky customer support tickets. Every failure must be routed to one of 3 distinct triage branches:

```
                          [Payment Attempt]
                                 │
           ┌─────────────────────┼─────────────────────┐
           ▼                     ▼                     ▼
    [Branch 1: User]     [Branch 2: Rail]     [Branch 3: Pending]
    Wrong PIN / Limit    NPCI / Bank Down     Money Debited, No Ack
           │                     │                     │
      Direct Retry         Smart Switch         Reassurance Stepper
   "Try another bank"    "Pay via ICICI/UPI"    "Money is safe in bank"
```

### Branch 1: User-Side Input & Limit Errors (Zero Bank Anxiety)
- **Causes:** Wrong UPI PIN, insufficient account balance, daily bank transfer limit exceeded.
- **Tone:** Constructive, calm, and actionable.
- **UX Requirements:**
  - Explicit headline: *"Incorrect UPI PIN entered"* or *"Daily limit reached for HDFC Bank"*.
  - Immediate recovery CTA: *"Retry with HDFC Bank"* or *"Choose another bank account"*.
  - Keep transaction context intact (payee, amount, order ID) without restarting the entire checkout.

### Branch 2: Bank / NPCI Rail Downtime (Predictive Routing)
- **Causes:** NPCI switch degradation, issuer bank core banking downtime, network timeout.
- **Tone:** Transparent, blaming the rail—not the user.
- **UX Requirements:**
  - Clear diagnosis: *"HDFC Bank servers are currently slow (84% failure rate). Your money has NOT been debited."*
  - Smart Switch action: Offer alternate payment rails immediately (e.g., *"Pay ₹1,299 using ICICI Bank"*, *"Pay via Card"*, or *"UPI Lite"*).
  - Do NOT prompt the user to re-try the same broken bank account repeatedly.

### Branch 3: Money Debited But Pending at Merchant (The #1 Anxiety State)
- **Causes:** Debited from payer's bank, but merchant gateway timed out before receiving the webhook acknowledgment.
- **Tone:** Maximum reassurance, unambiguous custody statement, zero red error icons.
- **UX Requirements:**
  - **Color & Icon:** Amber/Yellow progress badge (`#F59E0B`), NEVER a red failure cross (`#EF4444`).
  - **Prominent Custody Guarantee:** *"Your money of ₹2,450 is safe with your bank."*
  - **Resolution SLA:** *"Banks usually settle this within 15 minutes. If unresolved, ₹2,450 will be auto-refunded to your account within 48 hours."*
  - **Trackable Proof:** Display copyable Bank Reference Number (UTR / RRN) prominently: `UTR: 408291829102`.
  - **Persistent Status:** Add a sticky progress card on the home screen so the user doesn't wonder if the order was lost.

---

## KYC & Onboarding Drop-off Elimination

Identity verification is the highest drop-off funnel in FinTech. Optimize every micro-step:

### 1. Document OCR & Image Capture
- **Live Edge Detection:** Overlay an automatic rectangular guide with active feedback: *"Align PAN inside frame"*, *"Hold steady"*, *"Glare detected on top right"*.
- **Auto-Capture:** Trigger capture automatically when image sharpness, illumination, and corners pass local machine-learning thresholds.
- **Review Screen:** Allow user to inspect the captured card before uploading: *"Make sure your name and 10-digit PAN are clearly legible"*.

### 2. Aadhaar OTP & Mobile Verification
- **Masked Destination Display:** Always show destination: *"Enter 6-digit OTP sent to Aadhaar-linked mobile +91 ******4589"*.
- **30-Second Countdown Timer:** Display a non-clickable countdown: *"Resend OTP in 28s"*. Only activate *"Resend OTP via SMS"* or *"Get OTP via Call"* once the timer reaches zero.
- **Auto-Read / One-Tap Paste:** Provide WebOTP API (`autocomplete="one-time-code"`) or native SMS retriever so users never leave the app to copy numbers.

### 3. Video KYC (V-KYC) Pre-Flight Checklist
Never drop a user straight into a live agent video call without a 3-point pre-flight screen:
- [ ] Original physical PAN card in hand (laminated/photocopies rejected).
- [ ] Well-lit, quiet room (sound & lighting sensor gauge).
- [ ] Stable 4G/5G/Wi-Fi connection (signal indicator: Strong).
- **Wait-Time Transparency:** *"Agent will connect in ~45 seconds. Current queue: 2 users ahead."*

---

## DPDP Act 2023 & RBI Account Aggregator (AA) Architecture

Financial consent must be explicit, granular, and revocable under India's Digital Personal Data Protection (DPDP) Act:

### 1. Granular Purpose Specification
- Never bundle terms and conditions with marketing consent or third-party data sharing.
- Each permission card must specify:
  1. **What:** e.g., *"Past 6 months bank statement (Credit/Debit entries)"*.
  2. **Why:** e.g., *"To calculate your pre-approved loan limit of up to ₹5,00,000"*.
  3. **Duration:** e.g., *"Valid for one-time fetch only"* or *"Valid for 30 days"*.
  4. **Entity:** e.g., *"Fetched via RBI-regulated Account Aggregator (Setu / Anumati)"*.

### 2. Revocation & Data Management
- Users must have an in-app **Data Privacy Dashboard**:
  - Show active consents with an immediate, one-tap *"Revoke Access"* button.
  - Provide a clear *"Delete my financial records"* request flow with compliance timelines (e.g., *"Data purged within 7 business days, except records mandated by PMLA/RBI for 5 years"*).

---

## Transaction Receipt & Ledger Anatomy

Every transaction detail view must serve as a legally valid, trustworthy receipt:

```
┌──────────────────────────────────────────────┐
│  ✓ Payment Successful                        │
│  ₹4,850.00                                   │
│  DD MMM YYYY, 11:54:12 AM IST                │
│──────────────────────────────────────────────│
│  Paid To:         Zomato Media Pvt Ltd       │
│  UPI ID:          zomato@icici               │
│  Debited From:    HDFC Bank •• 4092          │
│  UPI Ref (UTR):   425109283741  [Copy]       │
│  Order ID:        #ORD-99824                 │
│──────────────────────────────────────────────│
│  Platform Fee:    ₹5.00                      │
│  GST (18%):       ₹0.90                      │
│  Total Debited:   ₹4,855.90                  │
│──────────────────────────────────────────────│
│  [Download Tax Invoice (PDF)]                │
│  [Share Receipt]                             │
└──────────────────────────────────────────────┘
```

- **Second-Precision Timestamp:** Never just show "Today" or "Yesterday". Financial disputes require exact second timestamps: `DD MMM YYYY, 11:54:12 AM IST`.
- **Copyable Reference Numbers:** The UTR/RRN is the universal dispute key. Include a dedicated one-tap copy button with instant toast confirmation: *"UTR copied to clipboard"*.
- **Privacy-Safe Screenshot Sharing:** When the user taps *"Share Receipt"*, automatically generate a clean card that masks sensitive balance or full account numbers while keeping the payment confirmation intact.