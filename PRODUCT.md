# Product

## Register

product

## Users

Multi-role, built around **Dana Okafor** — owner / licensed principal-producer of a
small-to-mid independent surety agency (Keystone Surety Partners). Dana holds a P&C
producer license, personally signs and binds bonds, and runs a book of 400–1,500
active bonds across court, contract, and license & permit classes. Today that means
swivel-chairing between an AMS (Applied Epic / AMS360), 3–5 carrier portals, a CRM,
email, and renewal spreadsheets.

Secondary role **Marcus Reilly** (CSR / account manager) can intake, draft, and
*propose*, but binding actions route to a licensed producer to confirm. A read-only
auditor role can see the activity log and nothing else. The role model is itself a
sellable, regulatory feature.

## Product Purpose

SuretyOS is an **AI surety operator** — it does the day-to-day job of a surety
producer (intake, underwriting prep, bond drafting, carrier submission, tracking,
renewals, compliance, client comms) across every common bond type, with a licensed
human approving every consequential action. It collapses the manual relay between
six disconnected systems into one work surface.

Success: one licensed producer runs a 1,300-bond book that used to need three or four
people; renewals are never missed (the single largest E&O exposure); and the agency's
AMS/carriers/CRM stay in sync with no double entry. The prototype must make an agency
owner say *"that's my employee's whole day"* and an investor say *"the confirm step is
the moat — it's compliant by construction."*

## Brand Personality

Modern and approachable, but financial-grade serious. The agent is a **seasoned
colleague, not a mascot** — calm, competent, outcome-first. Copy reads as the work
getting done (*"SuretyOS issued the bond,"* *"18 bonds renewed"*), never as feature
tutorials, never cutesy, never over-emoji. Three words: **trustworthy, fluent, calm.**

## Anti-references

- **Stuffy legacy insurance** — no dated government-form density, gray-on-gray, or
  cramped tables.
- **Generic SaaS template** — no purple gradients, identical icon-card grids, or the
  hero-metric vanity-dashboard cliché.
- **Novelty AI-chat framing** — the AI is doing a job, not chatting. The primary
  surface is a work feed, not a chatbot.
- **Cluttered enterprise** (Salesforce-style everything-at-once) and **flashy consumer
  fintech** (neon, gamified) are both out.

## Design Principles

1. **AI proposes. You confirm.** Every consequential action passes through a confirm
   pill. This is the regulatory boundary (only a licensed producer binds) *and* the
   trust mechanism — structural, not cosmetic.
2. **Sell the outcome, not the software.** Surfaces and copy describe work already
   done and the result, not features to operate.
3. **Suppress variance.** Surety is unforgiving on errors (wrong penal sum, wrong
   obligee, missed renewal, non-T-listed carrier on a federal bond). Structured
   proposals, always-visible validation, and the confirm step exist to kill variance.
4. **Make leverage legible.** The "already handled" work and the team-of-desks model
   must show that one person is supervising a team of specialists.
5. **Respect the insider.** Professional density of a pro broker workbench; status,
   waiting, and "what's blocking this" are first-class.

## Accessibility & Inclusion

WCAG 2.1 AA. Verified contrast on body and muted text against the warm-paper and deep-
navy surfaces; teal/amber/red status is never the only signal (always paired with an
icon and label); full keyboard paths and visible focus rings; `prefers-reduced-motion`
honored on the confirm sequence, card reveals, and the handled-strip expansion.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI primitives) ·
lucide-react icons · next-themes · motion. Convention: **build from shadcn components
and lucide icons only — no hand-authored SVGs.**
