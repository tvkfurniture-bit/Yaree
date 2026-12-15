# HIREME — Product Requirements Document (PRD)

**Product Name:** HIREME  
**Tagline:** *Your Time. Your Skills. Your Earning Opportunities.*  
**Version:** 1.0 (Phase 2 Controlled Baseline — OTP Auth Edition)  
**Target Market:** India (INR, `Asia/Kolkata`, `en-IN`, `hi-IN`, `bn-IN`)

---

## 1. Vision & Value Proposition

HIREME connects available human capability (18+ eligible workers) with genuine market demand from individuals, households, and businesses across physical and digital work.

- **Promise to Workers:** Discover legitimate opportunities and monetize skills and available time without paying to unlock work.
- **Promise to Customers:** Find suitable, transparently evaluated people to complete physical or digital work.
- **Promise to Businesses:** Access flexible, distributed workforce capacity with multi-user organization accounts and recurring shift/project workflows.

---

## 2. Controlled Market Entry & Commercial Engines

### 2.1 Dual-Track India Strategy
| Track | Geographic Coverage | Purpose |
|---|---|---|
| **Digital Marketplace** | Pan-India (`ALL_INDIA`) | Remote services, tutoring, design, data entry, development, digital projects |
| **Physical Marketplace** | Selected city zones (`Kolkata` initial pilot; `Bengaluru`, `Pune` expansion candidates) | Household assistance, repairs, retail support, events, local physical tasks |

### 2.2 Three Commercial Engines on Unified Infrastructure
1. **Engine 1 — Service Marketplace (P0):** Workers publish priced service packages (Fixed, Hourly, Daily, Per Task, Per Unit, Custom Quotation, Package). Revenue: 8–15% proposed commission on completed transactions.
2. **Engine 2 — Task Marketplace (P0):** Customers publish specific requirements (immediate, scheduled, one-time, recurring, multi-worker, remote, local physical). Eligible workers apply/quote. Revenue: 8–15% proposed commission on completed tasks.
3. **Engine 3 — Business Workforce Marketplace (P1):** Businesses post recurring shifts, headcount requirements, and bulk assignments. Revenue: proposed ₹499–₹2,999/month subscriptions, managed sourcing, and transaction fees.

**Commercial Rule:** Worker registration, profile creation, availability management, browsing, and task discovery remain **free**. Never confuse GMV (total customer transaction value) with platform gross revenue or net contribution margin.

---

## 3. Core Product Objectives (`OBJ-01` to `OBJ-10`)

| ID | Objective | Success Condition |
|---|---|---|
| `OBJ-01` | Make registration accessible | Fast mobile-first OTP onboarding with 18+ confirmation |
| `OBJ-02` | Enable professional identity | Every worker gets a public shareable profile (`/p/:slug`) + QR code |
| `OBJ-03` | Monetize available time | ON/OFF toggle + date/time slots + server-side double-booking prevention |
| `OBJ-04` | Generate work opportunities | Customers post structured tasks with policy checks |
| `OBJ-05` | Sell professional services | Workers publish multi-model priced service listings |
| `OBJ-06` | Facilitate transactions | Immutable booking scope, Calendar/Meet, and compliant settlement |
| `OBJ-07` | Establish trust | 5-tier granular verification, transaction-linked reviews, dispute handling |
| `OBJ-08` | Encourage repeat business | Rebooking, recurring tasks, and B2B workforce shifts |
| `OBJ-09` | Generate platform revenue | Configurable category commission rules and append-only ledger |
| `OBJ-10` | Scale across India | Dynamic admin-managed categories and city-zone activation |

**Primary Social & Activation KPI:** **Median time from worker registration to first completed paid task.**

---

## 4. User Roles & Permissions

A single user account may act simultaneously as **Worker** and **Customer**. Business users operate through organization accounts with multiple authorized members.

| Role | Core Capabilities |
|---|---|
| `GUEST` | Browse public profiles, public services, and open task summaries |
| `REGISTERED_USER` | Onboarding complete (18+ & DPDP consent); holds Worker and/or Customer capability |
| `WORKER` | Manage profile, availability, services, portfolio, task applications/quotations, bookings, earnings |
| `CUSTOMER` | Discover workers/services, post tasks, review quotes, book, pay via provider, review, raise disputes |
| `BUSINESS_CUSTOMER` | Create organization account, authorize members, post bulk/recurring shifts, manage attendance & invoices |
| `CATEGORY_MANAGER` | Create/configure dynamic categories, custom attribute schemas, risk levels, and mode restrictions |
| `VERIFICATION_MANAGER` | Review private identity/professional/business credentials (never exposed publicly) |
| `SUPPORT_AGENT` | Handle reports, cancellations, and dispute escalation |
| `FINANCE_MANAGER` | Review payments, commission rules, refunds, settlements, and ledger reconciliation |
| `SUPER_ADMIN` | Full system configuration, geographic city-zone activation, feature flags, audit logs |

---

## 5. Detailed Functional Modules (20 Modules)

1. **Module 01 — Registration & Authentication (P0 — OTP Edition):**  
   Server-verified **Email OTP** (free tier via GAS `MailApp`/`GmailApp`) as primary authentication, with extensible backend interface for optional Mobile SMS OTP when a gateway is configured. *Google Identity OAuth (`VITE_GOOGLE_CLIENT_ID`) is intentionally excluded per project owner decision.* Progressive onboarding: OTP verify → confirm 18+ age & DPDP consent → choose Earn / Hire / Both → basic city & language → progressive profile completion.
2. **Module 02 — Worker Professional Profile (P0):** Photo, public display name, headline, bio, city/locality/service area, languages, education, skills, experience, credentials, work history, portfolio media, social links, verification status, visibility controls. Sensitive identity docs are **never** shown publicly.
3. **Module 03 — Dynamic Category Management (P0):** Zero hardcoded categories in frontend. Admin-configurable parent/child taxonomy, custom dynamic attribute schemas, mandatory credentials, permitted service modes (remote/physical), risk classification, minimum age, and city restrictions.
4. **Module 04 — Skills & Capabilities (P0):** Global + category-linked reusable skills, Beginner/Intermediate/Advanced levels, self-declared vs. verified distinctions, endorsements, portfolio evidence.
5. **Module 05 — Availability Management (P0):** Global ON/OFF toggle, Physical/Digital/Both preference, specific available dates, start/end time slots, recurrence (daily/weekly/custom), service radius, temporary pause, and **server-side double-booking rejection**.
6. **Module 06 — Service Publishing (P0):** Multi-service listings supporting 7 pricing models: Fixed, Hourly, Daily, Per Task, Per Unit, Custom Quotation, Package.
7. **Module 07 — Customer Task Posting (P0):** Structured task creation (Immediate, Scheduled, One-time, Recurring, Multi-worker, Remote, Local Physical) with prohibited-category enforcement.
8. **Module 08 — Applications & Quotations (P0):** Worker task discovery, quotation submission, alternative schedule proposals, withdrawal before acceptance; customer comparison, shortlisting, Q&A, acceptance.
9. **Module 09 — Booking Management (P0):** Immutable agreed scope version & price, 9-step lifecycle (`REQUEST_CREATED` → `ACCEPTED` → `PAYMENT_CONFIRMED` → `BOOKING_CONFIRMED` → `WORK_STARTED` → `WORK_SUBMITTED` → `CUSTOMER_CONFIRMED` / `DISPUTE_WINDOW` → `SETTLEMENT_ELIGIBLE` → `CLOSED`), formal change-request workflow.
10. **Module 10 — Communication & Meetings (P0):** Booking-scoped messaging and attachments, Google Calendar event invites, and automated Google Meet links (`conferenceDataVersion=1`) for remote bookings; no unrestricted personal contact sharing prior to booking confirmation.
11. **Module 11 — Payment & Settlement (P0):** Authorized Indian marketplace payment provider integration, split/approved settlement, refunds/partial refunds, signed webhook verification, immutable append-only `Ledger`, and reconciliation. No internal unregulated wallet.
12. **Module 12 — Ratings & Reputation (P0):** Two-way reviews restricted strictly to eligible completed bookings (service quality, punctuality, communication, professionalism). Paid rating manipulation is prohibited.
13. **Module 13 — Portfolio & Work Evidence (P0):** Photos, short videos, descriptions, booking-linked platform-verified badges, explicit customer authorization for public display.
14. **Module 14 — Public Professional Pages (P0):** Shareable SEO URL (`/p/:workerSlug`), active services, verified badges, reviews, QR code generator, social share, enquiry/booking CTA.
15. **Module 15 — Business Workforce Management (P1):** Organization accounts, authorized team access, shift & headcount posting, recurring engagements, attendance tracking, downloadable statements.
16. **Module 16 — Notifications (P0):** Transactional email triggers via `MailApp` (quota-monitored) with optional SMS/WhatsApp extension hooks.
17. **Module 17 — Trust, Safety & Verification (P0):** Granular 5-tier badges (`Basic`, `Identity`, `Professional`, `Enhanced`, `Business` — never an unlabelled generic "Verified" badge), report/block, suspension, physical check-in/check-out, location confirmation, trusted-contact sharing.
18. **Module 18 — Dispute & Cancellation Management (P0):** Customer/worker cancellation, no-show, quality/scope/payment disputes, admin resolution, category-aware refund rules.
19. **Module 19 — Earnings & Financial Dashboard (P0):** Completed value, gross earnings, commission deductions, refunds, pending settlement vs. settled amount strictly separated, downloadable statements.
20. **Module 20 — Administration & Analytics (P0):** User/category/service/task moderation, verification review queue, commission configuration, reconciliation, dispute queue, city activation, audit logs, KPI dashboard.

---

## 6. Navigation & Visual UX Requirements

### 6.1 Visual System
- **Palette:** Forest Green (`#38765A`), Warm Ivory (`#FAF9F6`), Soft Sand (`#F0EDE5`), Charcoal (`#242521`), Emerald success, Amber warning, Restrained Red error.
- **Principles:** Mobile-first, image-led category cards, minimal text, large touch targets (min 44px), bottom navigation for authenticated mobile users, fast loading on low-bandwidth connections, `en-IN` / `hi-IN` / `bn-IN` localization readiness.

### 6.2 Navigation Structure
- **Public (8):** Home, Explore Services, Find Professionals, Browse Tasks, How HIREME Works, Become a Worker, Business Solutions, Sign In.
- **Worker (11):** Worker Dashboard, My Profile, My Services, Available Tasks, My Applications, My Bookings, Availability Calendar, Portfolio, Earnings, Reviews, Settings.
- **Customer (7):** Customer Dashboard, Discover Workers, My Tasks, My Bookings, Payments, Reviews, Settings.
- **Admin (12):** Overview, Users, Categories, Services, Tasks, Bookings, Transactions, Settlements, Verification, Disputes, Reports, Configuration.

### 6.3 Required Public Homepage Sections (16)
1. Branded header; 2. Hero (*"Turn Your Time Into Opportunity."*); 3. Supporting statement; 4. Search bar (service, skill, location); 5. Primary CTA (*Find Work*); 6. Secondary CTA (*Hire Professionals*); 7. Illustrated category discovery; 8. Featured professional cards; 9. Popular services; 10. Recently posted tasks; 11. How HIREME Works; 12. Clearly labelled demonstration worker success stories; 13. Business workforce solutions; 14. Trust & safety section; 15. Mobile app preview banner (honestly noting mobile app is upcoming, not yet live); 16. Professional footer.

---

## 7. Worker Protection Charter & Regulatory Readiness

- **Worker Protection Charter:** Zero fees to register or apply for work; no mandatory paid training/equipment; transparent upfront scope and commission; no public home addresses; no penalty for declining unsuitable work; explicit safety tools for women and students.
- **Compliance:** Designed for India's DPDP Rules 2025 (granular consent, access, correction, deletion, retention schedules) and RBI Payment Aggregator guidelines (external authorized settlement, merchant-of-record clarity, GST/TDS record readiness).

---

## 8. MVP Acceptance Scenario

Before Phase 3 sign-off, the complete end-to-end flow must execute cleanly against the live backend:
1. Worker (e.g., Priya) registers via OTP, confirms 18+, publishes spreadsheet skill & evening availability.
2. Customer posts a spreadsheet cleanup task.
3. System matches eligible available workers; Priya submits quotation.
4. Customer accepts quotation & completes payment via authorized provider.
5. Priya completes & submits deliverable; customer confirms completion.
6. Settlement eligibility & 10% commission are recorded in the immutable ledger.
7. Customer submits transaction-linked review; Priya's profile and portfolio update accordingly.
