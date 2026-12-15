# Product Requirements Document (PRD)
**Product Name:** Local Cafe Direct Ordering & WhatsApp Storefront  
**Target Market:** Jhunjhunu / Sikar (Tier-2 Cities, Rajasthan)  
**Document Version:** 2.1 (Pure PRD)  
**Status:** Ready for Stakeholder Review & Design Kickoff  

### Companion Documents (Modular Documentation Plan)
* **`cafe_ordering_prd_v2.md` (This Document):** Business goals, users, scope, functional requirements, user stories, business rules, and edge cases.
* **`ia_sitemap_userflows.md` (Next):** Information Architecture, Sitemap, and step-by-step User Flows.
* **`design.md` (Upcoming):** Visual direction, color tokens, typography, and component guidelines.
* **`trd.md` (Optional/Upcoming):** Tech stack, database schema, image optimization, and WhatsApp integration architecture.

---

## 1. Executive Summary & Problem Statement

### 1.1 Market Context
In Tier-2 cities like Jhunjhunu and Sikar, local cafes and food outlets face a major digital gap:
* **Aggregator Dependency (Zomato/Swiggy):** Cafes lose 25%–30% of their revenue to commissions, while local customers end up paying 30%–40% more due to markups, packaging fees, and platform taxes.
* **Manual Ordering Friction (WhatsApp/Instagram PDFs):** Cafes that take direct orders share static menu PDFs or photos. Customers have to zoom into PDFs, manually type item names, and wait for the owner to calculate the total bill—leading to slow orders and high drop-offs.
* **Lack of Direct Storefronts:** Even when local cafes have a basic web presence, it only displays an address and phone number without direct cart or ordering capabilities.

### 1.2 Product Vision
Build a lightweight, commission-free **Direct Ordering & WhatsApp Storefront** tailored for local cafe customers and non-tech-savvy shopkeepers. Customers can browse an up-to-date menu and place an order in under 45 seconds without creating an account, while the cafe owner receives instant order alerts on WhatsApp and manages unlimited menu items effortlessly from their phone.

---

## 2. Business Objectives & Success Metrics (KPIs)

| Objective | Description | Target KPI / Success Metric |
| :--- | :--- | :--- |
| **Frictionless Customer Ordering** | Eliminate login/OTP barriers so local users complete orders rapidly on mobile. | Average checkout time under 45 seconds. |
| **Zero Missed Orders** | Ensure the busy shopkeeper is alerted immediately without staring at a dashboard. | 100% of placed orders trigger an instant WhatsApp order slip. |
| **Owner Self-Sufficiency** | Allow the cafe owner to manage unlimited items, prices, stock, and photos independently. | Owner can add an item or mark it Out-of-Stock in under 30 seconds without developer help. |
| **Direct Revenue & Savings** | Give customers a clear reason to order directly instead of using aggregators. | 0% commission per order; clear direct-price savings messaging. |
| **Additional Revenue Capture** | Capture high-value local events like birthdays, anniversaries, and group hangouts. | Direct table/party inquiry submissions via WhatsApp. |

---

## 3. Target Users & Personas

### 3.1 Primary User: The Local Customer
* **Profile:** College students, youth groups, and local families in Jhunjhunu (Ages 16–45).
* **Discovery Channels:** Instagram Bio links, WhatsApp Status, Google Maps listings, and in-cafe QR codes.
* **Core Needs:**
  * Clear distinction between **Pure Veg** and **Non-Veg** items (critical in Rajasthan).
  * Fast browsing of popular local categories (Cold Coffee, Shakes, Burgers, Pizza, Momos, Combos, Birthday Cakes).
  * Familiar local payment options (**Cash on Delivery** and **Direct UPI / QR**).
  * No forced account creation or OTP delays.
* **Frustrations:** High extra charges on Zomato/Swiggy; unreadable PDF menus on WhatsApp.

### 3.2 Secondary User: The Cafe Owner (Shopkeeper / Admin)
* **Profile:** Local business owner who personally manages the counter, kitchen coordination, and self-delivery.
* **Primary Device:** Smartphone (WhatsApp is their most frequently used business app).
* **Core Needs:**
  * Ability to add an unlimited number of products and update images/prices anytime.
  * Instant notification whenever an order arrives so they can prepare and deliver it themselves.
  * Simple controls to pause orders when the shop is closed or mark finished items as "Out of Stock."
* **Frustrations:** Complex POS dashboards, desktop-only admin panels, and needing to call a developer for minor menu changes.

---

## 4. Product Scope (MVP Boundaries)

### 4.1 In-Scope (MVP Deliverables)
* **Customer Ordering Experience:** Unlimited browsable menu, search, Veg/Non-Veg filter, category filtering, cart management, and no-login guest checkout.
* **Fulfillment Modes:** Support for **Home Delivery**, **Self-Pickup (Takeaway)**, and **Dine-in (Table Order)**.
* **Payment Modes:** **Cash on Delivery (COD) / Pay at Counter** and **Static UPI QR Code**.
* **WhatsApp Notification System:** Structured order slip generation (with optional customer GPS location pin) and table/party inquiry forwarding.
* **Table Booking & Party Inquiry:** Simple inquiry capture for birthdays, anniversaries, and group gatherings.
* **Store Trust & Info:** Live Open/Closed status, offers/combos highlights, cafe ambience gallery, Google reviews showcase, location/timing info, and FSSAI license display.
* **Owner Admin Capabilities:** Secure login, Shop Open/Closed master switch, Live Orders list with status updates, Unlimited Menu CRUD (Add/Edit/Delete/Photo upload/Stock On-Off), and flexible Delivery/Store settings.

### 4.2 Out-of-Scope (Excluded from Current MVP)
* Customer accounts, passwords, OTP login, or customer-side order history.
* Automated Payment Gateway integration (e.g., Razorpay, Cashfree) requiring merchant KYC.
* Live GPS delivery rider tracking.
* Automated coupon engines, loyalty points, wallets, or multi-branch inventory management.
* Complex item-level modifiers/add-on builders (e.g., multi-step pizza crust/topping configurators) unless added as separate menu items.

---

## 5. Functional Requirements (Epics, User Stories & Acceptance Criteria)

### Epic 1: Storefront Discovery & Menu Browsing
* **US-1.1 (Live Store Status):** As a customer, I want to immediately see if the cafe is currently open or closed so that I know whether I can place an order right now.
  * *Acceptance Criteria:* Storefront clearly displays `Open Now` or `Currently Closed` synced in real time with the owner's admin switch.
* **US-1.2 (Fast Search & Filtering):** As a customer browsing a large menu, I want to search by dish name, filter by category, and toggle **Pure Veg Only** so I can find my food quickly.
  * *Acceptance Criteria:* Search filters items dynamically; Pure Veg toggle hides all non-veg items; categories dynamically reflect whatever categories the owner adds in Admin.
* **US-1.3 (Menu Item Details & Availability):** As a customer, I want to see the item name, Veg/Non-Veg indicator, bestseller tag (if applicable), short description, price, and photo (if available) so I can decide what to order.
  * *Acceptance Criteria:* Out-of-stock items are clearly marked unavailable and cannot be added to the cart; items without uploaded photos still display cleanly without broken visuals.
* **US-1.4 (Offers, Trust & Local Info):** As a customer, I want to view active combos/offers, cafe ambience photos, customer reviews, timings, and Google Maps directions so I trust the cafe before ordering or visiting.
  * *Acceptance Criteria:* Storefront displays offers/combos, ambience photos, review highlights, clickable phone/WhatsApp contact, map direction link, and FSSAI license placeholder.

### Epic 2: Frictionless Cart & Guest Checkout
* **US-2.1 (Cart Management):** As a customer, I want to add items, adjust quantities, remove items, and see my running total clearly before checking out.
  * *Acceptance Criteria:* Cart updates item count and grand total immediately; zero hidden platform fees are added.
* **US-2.2 (Order Type Selection):** As a customer, I want to choose between **Home Delivery**, **Self-Pickup**, or **Dine-in** so the cafe fulfills my order the way I want.
  * *Acceptance Criteria:* Checkout form adapts based on selection—requiring Address + Landmark (and optional GPS pin) for Delivery, Pickup Time for Self-Pickup, or Table Number for Dine-in.
* **US-2.3 (No-Login Guest Checkout):** As a customer, I want to place an order using only my Name, 10-digit Mobile Number, and fulfillment details without creating an account.
  * *Acceptance Criteria:* Form validates required fields (including 10-digit phone number) and allows instant order submission without OTP or registration.
* **US-2.4 (Local Payment Selection):** As a customer, I want to pay via **Cash on Delivery (COD)** or **UPI QR Code** so I can use my preferred local payment method.
  * *Acceptance Criteria:* COD is selectable by default; selecting UPI/QR displays the cafe's QR code and clear verification instructions before confirming the order.

### Epic 3: WhatsApp Order & Inquiry Notifications
* **US-3.1 (Automated Order Slip):** As a cafe owner, I want to receive a structured WhatsApp message the moment a customer places an order so I never miss an order while busy in the cafe.
  * *Acceptance Criteria:* Order submission saves the order in the Admin queue and generates a pre-formatted WhatsApp slip containing: Order ID, Order Type, Customer Name, Phone, Address + Google Maps Pin (if shared), Special Note, Itemized List with quantities, Total Bill, and Payment Mode.
* **US-3.2 (Order Confirmation):** As a customer, I want clear confirmation with my Order ID after placing an order so I know the cafe has received it.
  * *Acceptance Criteria:* Confirmation state shows the Order ID, summary, and expectation of a call/delivery from the cafe.

### Epic 4: Table Booking & Party Inquiries
* **US-4.1 (Event & Table Inquiry):** As a customer planning a birthday, anniversary, or group hangout, I want to submit my event details (Name, Phone, Occasion, Date, Time, Guest Count, and Cake/Decor notes) directly to the cafe.
  * *Acceptance Criteria:* Submitting the inquiry formats the details into a clean WhatsApp message sent directly to the cafe owner.

### Epic 5: Owner Self-Service Admin Panel
* **US-5.1 (Secure Access):** As a cafe owner, I want my admin controls protected by a simple PIN or username/password so customers cannot edit my menu or orders.
  * *Acceptance Criteria:* Unauthorized users attempting to access admin controls are prompted to log in.
* **US-5.2 (Master Shop Toggle):** As a cafe owner, I want a single switch to turn online ordering ON or OFF so I can pause orders at night or during extreme rush hours.
  * *Acceptance Criteria:* Turning the switch OFF immediately disables ordering on the customer storefront and shows a "Currently Closed" notice.
* **US-5.3 (Live Orders Queue):** As a cafe owner, I want to view incoming orders sorted newest-first, call customers with one tap, and update order statuses (`New`, `Preparing`, `Out for Delivery`, `Delivered`, `Cancelled`).
  * *Acceptance Criteria:* All placed orders appear in the queue with full customer/payment details; status changes persist cleanly.
* **US-5.4 (Unlimited Menu Management):** As a cafe owner, I want to add unlimited products, edit prices/names/photos anytime, delete items, and toggle items `In Stock` / `Out of Stock` with one tap.
  * *Acceptance Criteria:* Changes made in Admin reflect immediately on the customer storefront; no hard limit on total product count; photo upload is optional during creation and editable later.
* **US-5.5 (Flexible Store & Delivery Settings):** As a cafe owner, I want the option to update my WhatsApp number, UPI QR image, delivery radius text, minimum order value, and delivery charge whenever my business rules change.
  * *Acceptance Criteria:* Defaults are set to open/unrestricted (₹0 minimum order, ₹0 delivery charge, no strict timing lock) per current client brief, while remaining editable for future use.

---

## 6. Business Rules & Operational Logic

1. **Pricing Transparency:** All prices displayed on the menu are final direct-cafe prices unless the owner explicitly configures a delivery charge in settings.
2. **Unlimited Catalog Rule:** The system must support an unrestricted number of menu items and categories without requiring developer intervention.
3. **Default Open Operations:** Per client requirement, there are no hardcoded delivery radius blocks, minimum order limits, or automatic time-based cutoffs at launch. Availability is controlled manually via the owner's **Shop Open/Closed** toggle.
4. **UPI/QR Verification Rule:** Because no automated payment gateway is used, orders placed with UPI/QR must be clearly flagged as *"UPI/QR Selected — Verify on UPI App"* so the owner verifies receipt on their UPI app before dispatching.
5. **Stock Visibility Rule:** Marking an item "Out of Stock" must keep the item saved in Admin (for easy re-enabling the next day) while preventing customers from adding it to the cart.

---

## 7. Edge Cases & Risk Mitigation

| Edge Case / Risk | Required Product Behavior |
| :--- | :--- |
| **Customer visits when Shop is Closed** | Customer can still browse the full menu and view cafe info, but adding to cart / checkout is disabled with a clear closed banner. |
| **Owner adds an item without a photo** | Item still publishes and remains orderable; a clean default fallback state is shown instead of a broken image. |
| **Customer selects UPI/QR but doesn't actually pay** | WhatsApp slip and Admin order card explicitly remind the owner to verify payment in their UPI app before preparing/delivering. |
| **Incomplete or vague local address** | Checkout enforces a minimum address length, prompts for a nearby landmark, provides an optional GPS pin button, and includes a clickable phone number for the owner to call. |
| **Shopkeeper forgets to check Admin panel** | Instant WhatsApp notification acts as the primary alert mechanism so orders are never missed. |
| **Client has no fixed branding yet** | Product must launch with a neutral, adaptable cafe identity that allows dropping in a final logo/name later without rework. |

---

## 8. Constraints, Assumptions & Dependencies

### 8.1 Constraints
* **Budget:** ₹25,000 – ₹30,000 total (Design + Development).
* **Timeline:** 3–4 Days for MVP build and launch.
* **Research Limitation:** No physical on-site cafe visit possible; requirements are grounded in client interviews and Tier-2 market secondary research.

### 8.2 Assumptions
* The cafe owner has an active smartphone with WhatsApp and a valid UPI QR code.
* The cafe owner will initially use placeholder/stock images provided during launch and replace them with real dish photos later via the Admin panel.
* Self-delivery will be handled by the cafe owner/staff within Jhunjhunu.

### 8.3 Key Dependency (Gate 1)
* **Client Sample Approval:** Full development will begin only after the client reviews and approves an initial visual sample/prototype and confirms the project scope.

---

## 9. High-Level Release Milestones

* **Milestone 1 (Day 1): Approval Sample** — Present core customer & admin sample screens to client for sign-off.
* **Milestone 2 (Day 2): Customer Storefront MVP** — Complete menu browsing, search/filters, cart, guest checkout, and party inquiry.
* **Milestone 3 (Day 3): Owner Admin & WhatsApp Integration** — Complete `/admin` menu/order management and live WhatsApp slip flow.
* **Milestone 4 (Day 4): QA, Demo & Handover** — End-to-end mobile testing (COD + QR across Delivery/Pickup/Dine-in), dummy menu setup, owner walkthrough, and launch.