# SuretyOS — Prototype Product Specification

**Audience:** Prototyping / design-engineering team
**Purpose:** Build a clickable, realistic prototype that demonstrates SuretyOS running an independent surety agency's entire book end-to-end.
**Status:** v1 (prototype scope). This is a build-the-demo spec, not the production engineering spec.
**One-line product definition:** SuretyOS is an AI surety operator — it does the day-to-day job of a surety producer (intake, underwriting prep, bond drafting, carrier submission, tracking, renewals, compliance, client comms) across every common bond type, with a licensed human approving every consequential action.

---

## 0. How to read this spec

The goal of the prototype is to make a viewer — an agency owner or an investor — believe SuretyOS is a real, shipping product, and to walk them through **seven end-to-end use cases** without hitting a dead end.

**Read Section 1 first.** Most of the team will not be surety experts; Section 1 is the domain primer that makes every later screen make sense. Then prioritize, in order:

1. The **Operator Console** (Section 6) — the home surface where the AI works and the human confirms. This is the hero screen.
2. The **seven end-to-end flows** (Section 8) — each must click through start to finish.
3. **Realistic seed data** (Section 10) — names, carriers, penal sums, dates that read as authentic to an insider.
4. The **integrations surfaces** (Section 9) — AMS, carrier, CRM connection screens that look live.

Everything else is supporting. If you have to cut, cut depth in Section 11 before cutting any of the above.

---

## 1. Surety & agency workflow background (read this first)

This section exists so designers and engineers understand *what job the product is replacing*. Surety looks like insurance from the outside but behaves differently, and the agency's daily workflow is a manual relay across half a dozen disconnected systems. The product's magic is collapsing that relay. To design it well, you need to know what the relay actually is.

### 1.1 What surety actually is (and why it isn't insurance)

A surety bond is a **three-party guarantee**, not a two-party insurance policy:

- **Principal** — the party who must perform an obligation (the agency's client; e.g., a contractor who must finish a job, or an estate administrator who must handle assets honestly).
- **Obligee** — the party protected by the bond, who *requires* it (a court, a government agency, a project owner).
- **Surety** — the carrier that issues the bond and guarantees to the obligee that the principal will perform.

Key mental shift for the team: **insurance expects losses and pools premium to pay them; surety expects *zero* losses.** A bond is closer to a line of credit than to an insurance policy. If the surety pays a claim, it pursues the principal to be paid back — that's why the principal signs a **General Agreement of Indemnity (GAI)** promising to reimburse the surety. So "underwriting" a bond is really a *creditworthiness and capacity* assessment, not an actuarial risk-pooling exercise. This is why the workflow is document- and approval-heavy rather than quote-engine-heavy.

### 1.2 Who's who in the chain — where the agency sits

```
OBLIGEE (requires the bond)
   ▲
   │ guarantees performance to
   │
PRINCIPAL  ──is the client of──►  AGENCY / PRODUCER  ──places with──►  SURETY CARRIER
(needs bond)                      (SuretyOS user)        (sometimes via)      (issues on its paper)
                                                          MGA / MGU
```

- The **agency / producer** is the relationship owner and the workflow hub. They take the request, choose the market, prepare the package, get approval, issue/deliver the bond, invoice, and service it for life. **This is the role SuretyOS automates.**
- An **MGA/MGU** (managing general agent/underwriter) sometimes sits between the agency and the carrier with delegated authority for certain bond classes. For the prototype, treat them as another "market" the submission can route to.
- The **carrier** holds the underwriting authority and the paper. SuretyOS prepares and submits to them; it does **not** make the carrier's risk decision (see non-goals).

### 1.3 The main bond types — and why their workflows differ

The product must flex between two very different operating modes. Designers should feel this distinction in their bones:

| Class | Examples | Workflow character | Implication for UI |
|---|---|---|---|
| **Court / Fiduciary** | Probate: administrator, executor, guardian, conservator. Judicial: appeal, injunction, replevin, attachment | Often near-instant, form-driven by the specific court, small penal sums, individual principals, little/no financial underwriting | "Confirm-and-go": parse → validate form → confirm → issue in minutes |
| **Contract** | Bid, Performance, Payment, Maintenance/Warranty | Real underwriting: financials, work-in-progress (WIP) schedule, GAI, bonding capacity. Public works trigger Miller / Little Miller Act. Slower, package-based, carrier waits | "Assemble a package → submit → track carrier status → issue on approval" |
| **License & Permit (L&P)** | Contractor license, motor-vehicle dealer, utility/right-of-way, tax bonds | Required by a government body to obtain/keep a license; standardized forms; recurring annual term | Templated, renewal-heavy, batchable |
| **Notary / Fidelity / Misc. commercial** | Notary, employee dishonesty, lost-instrument, customs | Mostly standardized, small, high-volume | Templated, near-instant |

The single most important design consequence: **the same console must gracefully handle both a 4-minute instant court bond and a multi-day contract submission that's waiting on a carrier.** Status, waiting, and "what's blocking this" must be first-class.

### 1.4 How a bond gets placed today — the manual relay

This is the current-state workflow SuretyOS compresses. Every arrow below is a human re-keying data or swivel-chairing between systems. Show the team this so they understand what "magic" means here.

1. **Request arrives** — email, phone call, web form, carrier portal, or an existing-client renewal. Unstructured.
2. **CSR logs it** — re-keys the principal/obligee/amount into the **AMS** (Applied Epic / AMS360 / EZLynx).
3. **Producer identifies the bond type and the exact obligee-required form** — courts and agencies each mandate specific forms; using the wrong form is a rejection.
4. **Checks carrier appetite & capacity** — which market writes this class, at this size, for this principal's credit, within remaining single/aggregate limits.
5. **Logs into a carrier/MGA portal or surety platform** and **re-enters the same data** again.
6. **(Contract only)** assembles the underwriting package — financial statements, WIP, bank/CPA references, the signed **GAI**, bid results.
7. **Submits and waits** — instant for small court/L&P; hours-to-days for contract.
8. **On approval, produces the bond** — generates the obligee form, attaches the carrier **Power of Attorney (POA)**, obtains the producer's signature (wet or e-sign).
9. **Delivers** to the client and/or obligee; **invoices** the premium; **records the commission**.
10. **Files copies** into the AMS and document store, and **sets a manual renewal reminder** (a spreadsheet or calendar entry).

A small agency does this dozens of times a week. The producer *is* the integration layer between all these systems. **SuretyOS becomes that integration layer**, doing steps 1–10 and stopping at a human confirm wherever a licensed/binding decision is required.

### 1.5 The systems landscape (what's on the agency's desktop today)

- **AMS — the system of record:** Applied Epic, AMS360, EZLynx, Vertafore. Holds accounts, policies/lines, and accounting. Agencies will **not** abandon this; SuretyOS must sync *into* it, not replace it.
- **Carrier/MGA portals & surety platforms:** each carrier's own portal, plus aggregation/submission rails like **Surety2000**, **Tinubu**, and **Bond-Pro**, and instant-issue engines for small bonds.
- **CRM:** HubSpot or Salesforce for new-business pipeline and retention.
- **Comms & docs:** email (the de facto intake channel), document storage, e-signature (DocuSign), and accounting (QuickBooks) for premium/commission.
- **The core problem:** none of these talk to each other. The agency runs on copy-paste and tribal knowledge. That fragmentation is the opportunity.

### 1.6 Renewals & the continuation mechanic (why it's a hero use case)

Most bonds are **term bonds** — typically a one-year term — that don't simply expire. They **continue** via a **continuation certificate** the surety issues each term until the bond is released or cancelled. Some bonds are statutory/continuous; some step down or are released on project completion. Practically:

- Renewals are **recurring premium** — the lifeblood of agency revenue.
- A **missed renewal is the single largest E&O exposure** in a surety agency: an unbonded principal who thought they were covered, or a lapsed court/license bond.
- Today this is tracked **by hand**, in spreadsheets and calendar reminders. It is the most obviously automatable, highest-stakes part of the job — which is exactly why Renewals (Use Case 3, Section 8) is a centerpiece of the demo.

### 1.7 The documents the product must understand

Getting the *right* document, with the *right* values, on the *right* form is a core competency — not a formatting afterthought:

- **Bond form** — obligee-specific; the legally operative instrument.
- **Power of Attorney (POA)** — attaches the carrier's grant of authority to the signing producer; accompanies the bond.
- **General Agreement of Indemnity (GAI)** — the principal/indemnitors' promise to reimburse the surety; prerequisite for most contract and larger commercial bonds.
- **Rider** — amends an existing bond (change of penal sum, name, address, obligee).
- **Continuation certificate** — extends the term at renewal.
- **Invoice** — premium billed to the client; drives commission.

### 1.8 Compliance touchpoints designers must surface

These are where errors become liabilities — so the product should make them visible and hard to get wrong:

- **T-listing / U.S. Treasury Circular 570:** federal bonds (and many court/state bonds) require the surety to be on the Treasury's approved list, with an **underwriting limit** at least equal to the penal sum. A non-T-listed carrier on a federal bond is invalid. (See Use Case 7.)
- **Miller Act** (federal construction contracts over a threshold) and **Little Miller Acts** (state equivalents) mandate **performance and payment bonds** on public projects — and shape the obligee/dual-obligee structure.
- **Court-specific rules:** each court dictates form, penal-sum basis, and sometimes the acceptable sureties.
- **Producer licensing:** only a **licensed producer** can bind/sign. This is the legal basis for the human-confirm requirement — not a UX nicety, a regulatory boundary.

### 1.9 The economics (so the numbers on screen are believable)

- **Premium = rate × penal sum.** Rates vary by class: court/fiduciary low (~0.5%); contract tiered (~1.0–2.5%, lower as size rises and credit improves); L&P often fixed or banded.
- The **agency earns commission**, typically ~25–35% of premium.
- These figures are what the **Books** desk reconciles and what justifies SuretyOS's labor-replacement pricing. Keep premiums/commissions on screen consistent with these ranges.

### 1.10 Where the time actually goes (rank your "magic" accordingly)

Make the highest-friction tasks the most effortless in the prototype. Roughly in order of pain:

1. **Re-keying the same data** across email → AMS → carrier portal → invoice.
2. **Finding and filling the correct obligee form** (and not using a stale one).
3. **Chasing clients** for documents, financials, and signatures.
4. **Tracking renewals** and never missing one.
5. **Status-chasing carriers** on in-flight submissions.
6. **Reconciling** premium, commission, and carrier statements back to the AMS.

If the demo makes these six feel solved, an agency owner will recognize their entire week on screen.

---

## 2. Product thesis (why this shape)

SuretyOS follows the YC "AI-native services company" playbook (Charlie Warren, Startup School). The principles that directly shape this product:

- **AI does the bulk of the work; humans provide oversight that scales non-linearly.** The agent drafts, files, chases, and reconciles. The producer reviews and confirms. One licensed producer should be able to run a book that previously needed three or four people. The prototype must *show* this leverage — the human is approving, not typing.
- **Sell the outcome, not the software.** The product is framed as "the work getting done," not "a tool that helps you do the work." Copy throughout should read as *"SuretyOS handled X"*, *"3 bonds issued today"*, not *"use this feature to…"*.
- **Variance is the existential risk.** Surety is low-judgment at the task level but unforgiving on errors (wrong penal sum, wrong obligee, missed renewal, non-T-listed carrier on a federal bond). The product's entire trust model is built on suppressing variance: structured proposals, validation checks, and a confirm step on anything consequential.
- **Human-in-the-loop is non-negotiable.** Tagline: **"AI proposes. You confirm."** This is both the regulatory guardrail (unlicensed-producer liability) and the trust mechanism. Every consequential action in the prototype passes through a confirm pill.

**Scope discipline (a moat, keep it visible):** SuretyOS operates inside the *agency's* workflow — intake through issuance, tracking, renewal, and servicing. It does **not** do carrier underwriting/risk decisioning. It prepares and submits; the carrier underwrites. This keeps us out of Bond-Pro's enterprise/carrier lane and away from regulatory lines.

---

## 3. Primary persona

**"Dana" — owner/principal producer of a small-to-mid independent surety agency.**
- Holds a P&C producer license. Personally signs/binds bonds.
- Runs a book of 400–1,500 active bonds across court, contract, and license & permit.
- Today juggles: an AMS (Applied Epic or AMS360), 3–5 carrier/MGA portals (Liberty Mutual Surety, Travelers, CNA, Merchants, RLI), a CRM (HubSpot), email, and spreadsheets for renewal tracking.
- Pain: every bond is a manual relay between systems; renewals are tracked by hand; one missed continuation certificate is an E&O event; hiring trained surety staff is slow and expensive.

**Secondary persona — "Marcus," a CSR/account manager** who handles intake and servicing. In the prototype, Marcus can *propose* but only Dana (licensed) can *confirm* binding actions. Use this to demonstrate the role/permission model.

---

## 4. The core mental model: an AI operator with named "desks"

Present the AI not as a chatbot but as a **colleague who works a set of desks** — mirroring the jobs a surety employee does. Each desk is an agent capability with its own queue, proposals, and audit trail. This framing makes the leverage legible and gives the prototype a natural navigation.

| Desk | What it does (the employee's job it replaces) | Key confirm point |
|---|---|---|
| **Intake** | Reads inbound requests (email, web form, AMS task), classifies bond type, extracts principal/obligee/penal sum, opens a submission | Confirm the parsed bond details |
| **Submission** | Assembles the carrier package, picks the right market(s), checks appetite/eligibility, submits via portal/API | Confirm carrier + package before send |
| **Drafting** | Generates the bond form, rider, POA, continuation certificate from the correct obligee-approved template | Confirm/sign the executable document |
| **Renewals** | Watches every active bond's expiry/anniversary, drafts continuation certs and invoices, chases the client | Confirm renewal terms before issuing |
| **Compliance** | Validates T-listing (Circular 570), penal-sum limits, Miller Act/Little Miller Act triggers, state-form correctness | Flags blockers; human clears |
| **Client Desk** | Drafts and sends client/obligee/principal comms, collects docs, answers status questions | Confirm outbound on anything binding |
| **Books** | Reconciles bound vs. invoiced vs. carrier statement, syncs to AMS and accounting | Confirm reconciliation exceptions |

> **Prototype note:** You do not need seven separate screens. The desks are *facets* of the Operator Console (Section 6). A left-rail filter or tab set is enough. The point is that the viewer perceives a team of specialists, all supervised from one place.

---

## 5. Object model (so seed data is consistent)

Keep these entities consistent across every screen. IDs shown are illustrative formats.

- **Bond** `BND-2026-0412` — type, status, penal sum, effective/expiry dates, principal, obligee, carrier, premium, form #.
  - *Statuses:* `Draft → Submitted → Approved → Issued → Active → Renewing → Renewed / Cancelled / Expired`
  - *Bond classes:* Court (Probate/Fiduciary, Judicial), Contract (Bid, Performance, Payment, Maintenance), License & Permit, Notary, Fidelity.
- **Principal** `PRN-1182` — the obligor (the agency's client). Person or company. Has financials, indemnity (GAI) status, credit tier.
- **Obligee** `OBL-309` — who requires the bond (a court, state agency, GC, municipality). Carries the approved form.
- **Carrier / Market** `CAR-LM` — Liberty Mutual Surety, Travelers, CNA, Merchants Bonding, RLI, Hartford. Appetite profile, T-listed flag, single/aggregate limits.
- **Submission** `SUB-2026-0884` — a request being worked toward issuance. Links principal + obligee + bond + chosen carrier(s).
- **Indemnity Agreement (GAI)** `GAI-1182` — signed general agreement of indemnity for a principal.
- **Task / Proposal** `TSK-…` — a unit of agent work awaiting human confirm.
- **Renewal** `REN-2026-…` — a scheduled continuation/anniversary event on an active bond.
- **Document** — bond form, rider, POA, continuation certificate, invoice. Has a template source and a signature state.

---

## 6. The hero surface: Operator Console

This is the screen the demo opens on. It is a **work surface**, not a dashboard of vanity charts. Think "an inbox where the AI has already done the work and is asking you to confirm."

### 6.1 Layout (three panes)

```
┌──────────────┬───────────────────────────────────────┬──────────────────┐
│  LEFT RAIL   │           CENTER: WORK FEED            │  RIGHT: CONTEXT  │
│              │                                        │                  │
│ Agency name  │  "Today, SuretyOS handled 14 actions   │  Selected item   │
│ Desk filters │   and needs you on 4."                 │  detail:         │
│  • Intake 3  │                                        │  - parsed fields │
│  • Submission│  ▸ PROPOSAL cards (confirm/edit/deny)  │  - source email  │
│  • Drafting  │  ▸ Each card = one agent proposal       │  - validation    │
│  • Renewals 7│                                        │    checks        │
│  • Compliance│  Auto-completed items collapse into     │  - linked bond   │
│  • Client    │  an "Already handled" strip at top      │  - audit trail   │
│  • Books     │                                        │                  │
│              │                                        │  [Confirm] pill  │
│ Bond Ledger  │                                        │  [Edit] [Deny]   │
│ Integrations │                                        │                  │
│ Settings     │                                        │                  │
└──────────────┴───────────────────────────────────────┴──────────────────┘
```

### 6.2 The Proposal Card (the most important component)

Every piece of agent work renders as a card. Anatomy:

- **Desk tag** (e.g., `RENEWALS`) + confidence/urgency indicator.
- **Headline in outcome language:** *"Renew Performance Bond for Vanguard Builders — $250,000, expires in 11 days."*
- **What the agent did:** a 2–4 line plain-English summary of work already completed ("Drafted continuation certificate on Travelers form S-2104, calculated renewal premium $3,750 at 1.5%, matched obligee on file, queued client invoice").
- **The diff / what's changing:** show the proposed values. For edits, show old → new.
- **Validation strip:** green checks and any red blocker (e.g., ✓ T-listed carrier ✓ Penal sum within limit ⚠ Indemnity expires before bond term).
- **Confirm pill** (the brand accent shape) + **Edit** + **Deny w/ reason**.
- **Provenance link:** "Triggered by email from probate.clerk@… / AMS task #… / renewal schedule."

> **The confirm pill is the signature interaction.** It should feel weighty and satisfying — a single deliberate action that turns AI work into a bound, real-world outcome. Animate the card resolving into the "Already handled" strip on confirm.

### 6.3 "Already handled" strip

A collapsed band at the top: *"SuretyOS completed 14 actions today without needing you."* Expands to a list of low-risk auto-completed items (status syncs, document filing, client status replies, AMS updates). This is the screen that *sells the leverage* — most work needed zero human touch.

---

## 7. Information architecture / navigation

Top-level surfaces (left rail):

1. **Operator Console** — the work feed (default).
2. **Bond Ledger** — the full book: filterable table of all bonds with the "bond ledger" visual motif (running rows, status pills, expiry heat). This is the system-of-record view.
3. **Principals** — clients, their bonds, indemnity status, exposure.
4. **Submissions** — in-flight requests by stage (kanban: Draft / Submitted / Approved / Issued).
5. **Renewals** — calendar + list of upcoming continuation events, 90/60/30-day windows.
6. **Integrations** — AMS, carriers, CRM, email connection status.
7. **Agent Activity / Audit** — chronological log of every agent action + every human confirm (the compliance record).
8. **Settings** — users/roles/licenses, templates, appetite rules, confirm thresholds.

---

## 8. End-to-end use cases (the demo spine)

Each flow below should click through completely. For each, I give: **trigger → agent work → confirm point(s) → systems touched → end state.** Build all seven; they collectively prove "runs the whole book."

### Use Case 1 — New court bond, intake to issuance (the wedge)
*Probate / fiduciary administrator bond.*

1. **Trigger:** Email lands from a paralegal: *"We need a $75,000 administrator's bond for the Estate of Harold Vance, Maricopa County Superior Court, case PB2026-00417."*
2. **Intake desk:** parses → bond class *Court/Fiduciary*, obligee *Maricopa County Superior Court*, penal sum *$75,000*, principal *Linda Vance (administrator)*. Opens `SUB-2026-0901`. Card: *"New court bond request parsed — confirm details."*
3. **Human confirm #1:** Dana glances at parsed fields in the right pane, fixes nothing, hits **Confirm**.
4. **Compliance desk (auto):** checks county-approved form, penal-sum band, no GAI required under threshold for this principal tier. All green.
5. **Submission desk:** matches market — court/fiduciary appetite → *Merchants Bonding* (instant) vs *RLI*. Proposes Merchants, premium *$375* at the published rate. Card shows the carrier rationale.
6. **Human confirm #2:** Confirm carrier + premium.
7. **Drafting desk:** generates the bond on the Maricopa-approved form, populates POA, prepares for Dana's signature.
8. **Human confirm #3 (the bind):** Dana signs. Bond issues → `BND-2026-0412` status *Issued/Active*.
9. **Client desk (auto):** emails executed bond + invoice to the paralegal; files PDF to the principal record; pushes the policy to **Applied Epic**; logs the won deal in **HubSpot**.
10. **End state:** Console shows *"Court bond issued — $75,000, Estate of Vance. 8 minutes, 3 confirmations."* Contrast caption: "Typical manual handling: ~2 hours across 4 systems."

### Use Case 2 — Contract performance & payment bond to Liberty Mutual
*Demonstrates real carrier submission + larger-exposure underwriting prep.*

1. **Trigger:** Existing principal *Vanguard Builders* (GC) requests a P&P bond on a $1.2M public school project; penal sum 100% ($1.2M perf + $1.2M payment). Comes in via AMS task.
2. **Intake + Compliance:** detects *public works → Little Miller Act* applies; flags dual-obligee (school district + statutory). Pulls Vanguard's GAI on file (`GAI-1182`, current).
3. **Submission desk:** assembles the contract surety package — bonded work program, WIP, financials on file, the bid result. Checks Liberty Mutual appetite and Vanguard's single/aggregate availability ("$1.2M against $5M single / $12M aggregate — within limits"). Proposes submission to **Liberty Mutual Surety** via Surety2000/portal.
4. **Human confirm:** Dana reviews the package summary, confirms send.
5. **Carrier liaison (auto):** submits; shows a live "Submitted → Under review → Approved" tracker on the submission card (prototype: scripted state advance). Surfaces the carrier's approval + rate.
6. **Drafting + bind:** generates perf + payment bonds on Liberty's forms; Dana signs. Issued.
7. **End state:** Bonds active, AMS + HubSpot updated, broker commission recorded in **Books**. Shows the dual-bond, dual-obligee structure cleanly.

### Use Case 3 — Renewal season, run automatically
*The clearest "replaces an employee" story.*

1. **Trigger:** Renewals desk continuously watches expiries. Console banner: *"23 bonds renew in the next 90 days. SuretyOS has prepared 18."*
2. **Batch view:** Renewals surface lists each: continuation certificate drafted, renewal premium computed, obligee/form matched, client invoice queued. 18 are clean (auto-prepared); 5 have exceptions.
3. **Exceptions are the demo gold:**
   - One principal's **indemnity expires before the renewed term** → blocker, agent drafted a GAI refresh request.
   - One carrier **non-renewed** the class → agent proposes re-marketing to an alternate.
   - One bond's **penal sum should step down** per a contract milestone → agent proposes the reduction.
4. **Human confirm:** Dana bulk-confirms the 18 clean renewals with one action ("Confirm all clean"), then handles the 5 exceptions individually.
5. **Client + Books (auto):** continuation certificates issued, invoices sent, AMS/accounting updated.
6. **End state:** *"18 bonds renewed, 5 exceptions resolved, $61,400 premium retained."* Caption: zero missed renewals = zero E&O exposure.

### Use Case 4 — AMS sync (Applied Epic / AMS360)
*Proves it slots into the agency's system of record, doesn't replace it.*

1. **Integrations → AMS:** show a connected **Applied Epic** card (green, "Last sync 4 min ago, 1,284 policies").
2. **Demonstrate two-way:** a bond issued in SuretyOS appears as a policy/line in Epic; a client/account created in Epic flows into SuretyOS as a Principal.
3. **Conflict handling:** show one field-mismatch the agent caught (address differs between systems) and proposed a reconciliation. Human confirms source of truth.
4. **End state:** "Books and AMS reconciled. No double entry." This is a critical adoption objection — agencies won't run a parallel system. Make the sync feel effortless and trustworthy.

### Use Case 5 — Carrier portal connections (the markets)
*Liberty Mutual + the panel.*

1. **Integrations → Carriers:** a grid of connected markets — **Liberty Mutual Surety, Travelers, CNA Surety, Merchants Bonding, RLI, The Hartford** — each with: connection status, appetite summary, the principal's available single/aggregate capacity, and turnaround SLA.
2. **Show appetite-driven routing:** when a submission is built, SuretyOS explains *why* it routed to a given market ("Court/fiduciary, <$100k, instant-issue → Merchants. Contract >$1M → Liberty."). This is the "domain fluency" the YC playbook prizes, made visible.
3. **End state:** the viewer sees SuretyOS as the connective tissue across the whole carrier panel, not a single-carrier tool.

### Use Case 6 — HubSpot / CRM + new-business pipeline
*Proves it touches the revenue side too, not just servicing.*

1. **Integrations → CRM (HubSpot) connected.**
2. **Trigger:** a web lead / inbound asks about bonding capacity. Intake desk qualifies, creates a HubSpot deal, drafts a first-response email, and pre-builds a submission shell so the producer can quote fast.
3. **Show closed-loop:** when a bond issues, the HubSpot deal moves to Won with premium/commission written back. When a renewal is at risk, a retention task appears in HubSpot.
4. **End state:** "Pipeline and book stay in sync. SuretyOS works new business and servicing from the same brain."

### Use Case 7 — Compliance & the "AI proposes, you confirm" guardrail
*The trust + regulatory story, shown not told.*

1. **Trigger:** a federal project bond request comes in naming a carrier that is **not on Treasury Circular 570 (not T-listed)** at the required limit.
2. **Compliance desk:** **blocks** the submission, explains the Circular 570 limit shortfall, and proposes a compliant alternative carrier with adequate underwriting limit.
3. **Show the boundary clearly:** anywhere a binding/licensed action is involved, the agent stops at the confirm pill. Surface a one-liner: *"SuretyOS prepares and proposes. A licensed producer binds. Always."*
4. **Audit view:** open Agent Activity and show the immutable log — every agent action and every human confirm, timestamped, attributable to the licensed user. This is the E&O / regulatory artifact.
5. **End state:** the viewer understands the human-in-the-loop is structural, not cosmetic.

---

## 9. Integrations surfaces (spec for the "connected" feel)

Build a single **Integrations** page with category sections. Each connector is a card: logo, status (Connected/green, Action needed/amber, Available/grey), last-sync timestamp, a 1-line scope, and a "Manage" affordance. Connected ones should expose a small live-looking stat.

- **Agency Management Systems:** Applied Epic *(connected)*, AMS360, EZLynx, Vertafore.
- **Carriers / Markets & surety platforms:** Liberty Mutual Surety, Travelers, CNA Surety, Merchants Bonding, RLI, The Hartford; platform rails **Surety2000, Tinubu, Bond-Pro** shown as submission/eDelivery channels.
- **CRM / Marketing:** HubSpot *(connected)*, Salesforce.
- **Comms / Docs / Accounting:** Gmail/Outlook *(connected, this is the agent's inbox)*, DocuSign (e-sign), QuickBooks (premium/commission).

> For the prototype, "connected" is scripted. The value is in how *credible and specific* each card reads. Use the real product names and plausible stats.

---

## 10. Seed data (use this exact set for consistency)

**Agency:** Keystone Surety Partners — 2 producers (Dana Okafor, licensed; Marcus Reilly, CSR), 1,284 active bonds.

**Principals (clients):**
- Vanguard Builders LLC — GC, GAI on file, $5M single / $12M aggregate (Liberty), contract surety.
- Linda Vance — individual, estate administrator (court/fiduciary).
- Sierra Mechanical Inc. — subcontractor, bid + P&P bonds.
- Ridgeline Notary Services — license & permit + notary.
- Cobalt Energy Co. — license & permit (utility/right-of-way).

**Carriers:** Liberty Mutual Surety, Travelers, CNA Surety, Merchants Bonding, RLI, The Hartford. (T-listed flags on all; vary limits.)

**Live items to seed the Console with on load:**
- Court bond request — Estate of Harold Vance, $75,000, Maricopa County (Use Case 1).
- Contract P&P — Vanguard Builders, $1.2M public school, Liberty Mutual (Use Case 2).
- 23 renewals in 90 days, 18 auto-prepared, 5 exceptions (Use Case 3).
- 1 AMS field-conflict to reconcile (Use Case 4).
- 1 non-T-listed compliance block (Use Case 7).

**Plausible numbers to reuse:** court/fiduciary premium rates ~0.5%; contract rates ~1.0–2.5% of penal sum tiered by size; continuation/renewal at the same class rate; commission 25–35% of premium.

---

## 11. Visual design direction

- **Palette:** navy `#0E2744` (primary/structure), teal `#0D9F7E` (action/confirm/success), white. Use teal *sparingly and meaningfully* — it marks agent action and the confirm pill.
- **Signature motif — the "bond ledger":** horizontal running rows with status pills and a faint ledger rule, used in the Bond Ledger and "Already handled" strip. It should evoke a clean, modern book of record.
- **Confirm pill:** the brand's rounded "confirmed" shape, echoing the logo. This is the most-touched control; make it feel deliberate (subtle press state, success check on resolve).
- **Tone of copy:** outcome-first, calm, competent. *"SuretyOS issued the bond."* Never cutesy, never over-emoji. The agent is a seasoned colleague, not a mascot.
- **Density:** professional/dense like a pro tool (think a modern broker workbench), not a consumer app. Insiders should feel it respects their workflow.
- **Avoid:** vanity dashboards, novelty AI-chat framing. The AI is doing a job, not chatting.

---

## 12. Roles & permissions (show in Settings + enforce in flows)

- **Licensed Producer (Dana):** can confirm/bind/sign. Sees confirm pills on consequential actions.
- **CSR / Account Manager (Marcus):** can intake, draft, and *propose*, but binding actions route to a licensed producer for confirm. Demonstrate by having Marcus prepare a bond that lands in Dana's queue.
- **Read-only / auditor:** sees the Agent Activity log, no actions.

This enforces the regulatory story and is itself a sellable feature.

---

## 13. Explicit non-goals (keep the prototype honest)

- **No carrier underwriting / risk decisioning.** SuretyOS prepares and submits; carriers underwrite. Do not show SuretyOS "approving" risk.
- **No fabricated bind without human confirm.** Every issuance passes a confirm pill.
- **Not a single-bond-type tool.** The demo must move across court, contract, L&P, and renewal to prove full-book coverage.
- **Not a chatbot.** A conversational helper can exist as a secondary affordance, but the primary surface is the work feed.

---

## 14. Prototype screen checklist (build list)

Minimum screens for a complete click-through:

1. Operator Console — work feed with proposal cards + "Already handled" strip.
2. Proposal Card detail (right pane) with validation strip + confirm pill.
3. Bond Ledger — filterable book-of-record table.
4. Principal detail — one client (Vanguard) with bonds, GAI, exposure.
5. Submissions kanban — Draft/Submitted/Approved/Issued with the Liberty Mutual live tracker.
6. Renewals — calendar/list with the 18-clean / 5-exception split + bulk confirm.
7. Integrations — AMS, Carriers, CRM, Comms cards.
8. Agent Activity / Audit log.
9. Settings — users/roles/licenses + confirm thresholds + templates.
10. A "bond issued" success/confirmation moment (the satisfying end state).

---

## 15. Success criteria for the prototype

The prototype succeeds if a surety agency owner watching the demo says some version of:
- *"That's literally my employee's whole day."*
- *"Where's the catch on the renewals — it really tracks all of them?"*
- *"It connects to my Epic and Liberty without me re-keying?"*

And an investor watching says:
- *"One licensed person is running a 1,300-bond book."* (operating leverage)
- *"The confirm step is the moat — it's compliant by construction."* (variance/trust)
- *"This is the whole book, not a point tool."* (adoption)

If the click-through delivers those three reactions across the seven use cases, the prototype has done its job.

---

*Prepared for the SuretyOS prototyping team. Grounded in the YC AI-native-services playbook: AI does the work, humans confirm, sell the outcome, kill variance.*