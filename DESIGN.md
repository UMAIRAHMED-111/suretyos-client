# Design

Visual system for the SuretyOS client. The brand is committed **navy + teal**; the
design *language* is "Claude" — warm paper in light mode, deep navy in dark mode,
generous air, an editorial serif for outcome moments, and mono for the bond-ledger
figures. Teal is rationed: it marks agent action and the confirm pill, nothing else.

## Theme

- **Light (primary):** warm near-white "paper" surfaces, deep navy-ink text, soft
  elevation via shadow. Calm and editorial.
- **Dark:** deep navy-tinted workspace; depth comes from lighter surfaces, not shadow;
  body weight steps down slightly for light-on-dark legibility.
- Toggle via `next-themes` (`class` strategy), default light, system-aware.

## Color (OKLCH)

Tokens live in `src/app/globals.css` as CSS variables, mapped into Tailwind via
`@theme inline`. Semantic shadcn tokens are overridden and brand/state tokens added.

| Role | Light | Dark | Use |
|---|---|---|---|
| `--background` (paper) | `oklch(0.979 0.005 95)` | `oklch(0.205 0.022 262)` | App surface |
| `--card` | `oklch(0.998 0.0015 95)` | `oklch(0.238 0.025 262)` | Cards, panels |
| `--surface-sunken` | `oklch(0.957 0.006 95)` | `oklch(0.18 0.022 262)` | Wells, validation, ledger |
| `--foreground` (ink) | `oklch(0.24 0.012 265)` | `oklch(0.93 0.006 95)` | Body text |
| `--muted-foreground` | `oklch(0.49 0.018 262)` | `oklch(0.715 0.02 250)` | Secondary text (AA-verified) |
| `--navy` (primary) | `oklch(0.27 0.055 258)` | — | Structure, chrome, avatars |
| `--confirm` / `--teal` | `oklch(0.62 0.123 168)` | `oklch(0.68 0.123 168)` | Confirm pill, agent action, success |
| `--warning` | `oklch(0.78 0.14 78)` | `oklch(0.80 0.13 80)` | Exceptions, time pressure |
| `--danger` / destructive | `oklch(0.55 0.205 25)` | `oklch(0.62 0.19 25)` | Blockers |
| `--info` | `oklch(0.50 0.10 255)` | `oklch(0.66 0.10 252)` | Informational |

Each state also has a `-subtle` surface tint and an `-ink` text variant for use on
light backgrounds at AA contrast. Strategy: **Restrained** — warm-paper / deep-navy
neutrals carry ~60%, navy structure ~30%, teal accent <10%.

## Typography

Three families, loaded via `next/font/google` as CSS variables, each with a role:

- **Hanken Grotesk** (`--font-sans`) — all UI, labels, data, body. Warm humanist
  grotesque; the workbench legibility layer.
- **Source Serif 4** (`--font-serif`) — *outcome moments only*: the console greeting,
  end-states, the "AI proposes. You confirm." line. The editorial / Claude voice.
- **JetBrains Mono** (`--font-mono`) — bond IDs, case numbers, penal sums and ledger
  figures, always `tabular-nums`. Reinforces the system-of-record motif.

Fixed `rem` scale (product register, not fluid). `text-wrap: balance` on headings,
`pretty` on prose.

## Signature elements

- **Confirm pill** (`components/app/confirm-pill.tsx`) — the most-touched control and
  the brand's rounded "confirmed" shape (echoes the teal bar in the logo mark). Firm
  press, a brief "Binding…/Clearing…" beat, then a success check before it resolves;
  the card animates out into the "Already handled" strip. Reduced-motion: instant.
- **Bond-ledger rule** (`.ledger-rule` utility) — a faint hairline baseline under
  running rows (the "Already handled" list, future Bond Ledger). Evokes a clean,
  modern book of record.
- **Proposal card** (`components/app/proposal-card.tsx`) — desk tag + confidence,
  outcome headline, "what SuretyOS did," a hero mono figure, the validation strip, and
  the confirm/edit/deny row with provenance.

## Layout — chat-first, three zones

Modeled on Claude's product organization (left rail · work canvas · conversation):

- **Left:** desk/navigation rail (17rem, second neutral layer). Below `lg` it
  collapses to a mobile top bar + drawer (`sheet`).
- **Center (`MainArea`):** the current page — Operator Console feed, Bond Ledger, etc.
  Single-column, centered (`max-w-3xl`). Hidden when the chat is expanded to full.
- **Right — the SuretyOS chat dock** (`components/app/chat/`): a persistent
  conversation present on every page, with three modes the user controls:
  `collapsed` (slim "Ask SuretyOS" launcher) · `docked` (26rem, default) ·
  `full` (takes over the canvas, Claude-home style with a centered serif greeting).
  State lives in `ChatProvider`. On mobile the dock becomes a right `sheet` opened
  from the top bar's "Ask" button.

**Chat surface borrows Claude's patterns**, rendered in SuretyOS's voice: a rounded
**composer** with quick-action chips and a teal send button; **collapsible tool-step
chips** ("Scanned 7 desks ›"); user bubbles + assistant blocks; and **inline proposal
cards** carrying the confirm pill + an expandable parsed-fields/audit disclosure — so
work happens *in the conversation*. Teal (not Claude's coral) stays the action color,
keeping the navy+teal brand. Selecting a card in the center **opens it in the chat**
(`ChatProvider.inspect`), which is viewport-aware (docked panel on desktop, sheet on
mobile). The confirm model — "AI proposes, you confirm" — is unchanged.

- Scrolling uses native `overflow-y-auto` (reliable wheel/trackpad), not a JS
  scroll-area component.
- Semantic z-index via shadcn/Base UI portals; no arbitrary values.

## Motion

`motion` library. 150–320ms, ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`); no bounce.
State-conveying only — confirm sequence, card resolve (popLayout), handled-strip
height, theme icon. Every animation has a reduced-motion path; a global
`prefers-reduced-motion` reset backs it up.

## Components & icons

shadcn/ui (Base UI primitives — note: composition uses the `render` prop, not
`asChild`; `Button` exposes `buttonVariants` for styling links). All icons from
**lucide-react**. The logo uses the brand PNG mark (`public/brand/`). **No custom SVGs.**
