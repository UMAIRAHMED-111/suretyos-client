"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ShieldCheck,
  Lock,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GoogleIcon } from "@/components/app/google-icon";
import { Input } from "@/components/ui/input";
import mark from "../../../public/brand/mark-512.png";

export default function LoginPage() {
  return (
    <div className="min-h-dvh bg-background">
      <TopNav />
      <Hero />
      <Pricing />
      <Faq />
      <Footer />
    </div>
  );
}

/* ---- Nav ------------------------------------------------------------------ */

function TopNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/login" className="inline-flex items-center gap-2.5">
          <Image src={mark} alt="" width={30} height={30} className="rounded-[27%] ring-1 ring-black/5" />
          <span className="text-[1.0625rem] font-semibold tracking-[-0.01em] text-foreground">
            Surety<span className="text-muted-foreground">OS</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <a href="#pricing" className="hidden rounded-md px-3 py-2 text-[0.875rem] font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">
            Pricing
          </a>
          <a href="#faq" className="hidden rounded-md px-3 py-2 text-[0.875rem] font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">
            FAQ
          </a>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[0.875rem] font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Log in
          </Link>
        </nav>
      </div>
    </header>
  );
}

/* ---- Hero (intro animation + login card) --------------------------------- */

function Hero() {
  const reduce = useReducedMotion();
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.12, delayChildren: 0.05 } },
  };
  const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];
  const item = {
    hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 16, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease } },
  };

  return (
    <section id="login" className="relative overflow-hidden">
      {/* soft brand glow */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-3xl rounded-full bg-confirm/10 blur-3xl" />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-8">
        {/* Copy */}
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-xl">
          <motion.div variants={item} className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-[0.8125rem] font-medium text-muted-foreground shadow-[var(--shadow-card)]">
            <span className="flex size-1.5 rounded-full bg-confirm" />
            The AI surety operator
          </motion.div>
          <motion.h1 variants={item} className="text-balance font-serif text-[2.5rem] font-medium leading-[1.05] tracking-[-0.02em] text-foreground sm:text-[3.25rem]">
            The operating system for{" "}
            <span className="text-confirm">surety agencies.</span>
          </motion.h1>
          <motion.p variants={item} className="mt-5 max-w-md text-pretty text-[1.0625rem] leading-relaxed text-muted-foreground">
            SuretyOS runs your whole book — intake, underwriting prep, drafting,
            submission, renewals and compliance. The agent does the work; a licensed
            producer confirms every bind.
          </motion.p>
          <motion.ul variants={item} className="mt-7 space-y-2.5">
            {[
              "One producer runs a 1,300-bond book",
              "Connects to Applied Epic, Liberty Mutual & your panel",
              "Never miss a renewal — zero E&O exposure",
            ].map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-[0.9375rem] text-foreground/90">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-confirm-subtle text-confirm">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                {f}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        {/* Login card */}
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : 0.3 }}
          className="mx-auto w-full max-w-md"
        >
          <LoginCard />
        </motion.div>
      </div>
    </section>
  );
}

function LoginCard() {
  const [email, setEmail] = React.useState("");
  const router = useRouter();
  const enter = () => router.push("/");
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-raised)] sm:p-8">
      <div className="text-center">
        <Image src={mark} alt="" width={44} height={44} className="mx-auto rounded-[27%] ring-1 ring-black/5" />
        <h2 className="mt-4 font-serif text-2xl font-medium tracking-[-0.01em] text-foreground">
          Welcome to SuretyOS
        </h2>
        <p className="mt-1 text-[0.875rem] text-muted-foreground">
          Log in to your agency workspace.
        </p>
      </div>

      <button
        type="button"
        onClick={enter}
        className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-border bg-background px-4 py-2.5 text-[0.9375rem] font-semibold text-foreground shadow-[var(--shadow-card)] transition-colors hover:bg-muted"
      >
        <GoogleIcon className="size-[1.15rem]" />
        Continue with Google
      </button>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[0.75rem] font-medium uppercase tracking-[0.08em] text-muted-foreground">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <label htmlFor="login-email" className="text-[0.8125rem] font-medium text-foreground">
        Work email
      </label>
      <Input
        id="login-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@youragency.com"
        className="mt-1.5 h-11"
      />
      <button
        type="button"
        onClick={enter}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-confirm px-4 py-2.5 text-[0.9375rem] font-semibold text-confirm-foreground shadow-[var(--shadow-pill)] transition-colors hover:bg-confirm-hover"
      >
        Continue with email
        <ArrowRight className="size-4" />
      </button>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-[0.75rem] text-muted-foreground">
        <Lock className="size-3.5" />
        Enterprise-grade security · SOC 2 in progress
      </p>
      <p className="mt-3 text-center text-[0.75rem] leading-snug text-muted-foreground">
        By continuing you agree to our{" "}
        <a href="#" className="font-medium text-foreground underline-offset-2 hover:underline">Terms</a>{" "}
        and{" "}
        <a href="#" className="font-medium text-foreground underline-offset-2 hover:underline">Privacy Policy</a>.
      </p>
    </div>
  );
}

/* ---- Pricing ------------------------------------------------------------- */

const TIERS = [
  {
    name: "Solo",
    price: "$199",
    cadence: "/mo",
    blurb: "For a single licensed producer running their own book.",
    cta: "Start free trial",
    featured: false,
    features: ["Up to 250 active bonds", "1 producer seat", "Court, L&P & notary playbooks", "Email & shared-form intake", "Applied Epic sync"],
  },
  {
    name: "Agency",
    price: "$499",
    cadence: "/mo",
    blurb: "For growing agencies running a full multi-class book.",
    cta: "Start free trial",
    featured: true,
    features: ["Up to 1,500 active bonds", "5 seats · role-based access", "All bond-type playbooks", "Full carrier panel & submission rails", "Renewals automation & audit log", "Priority support"],
  },
  {
    name: "Scale",
    price: "Custom",
    cadence: "",
    blurb: "For large agencies and MGAs with delegated authority.",
    cta: "Talk to sales",
    featured: false,
    features: ["Unlimited bonds & seats", "MGA / sub-producer hierarchies", "Custom workflows & SLAs", "SSO & advanced compliance", "Dedicated success manager"],
  },
];

function Pricing() {
  return (
    <section id="pricing" className="border-t border-border bg-surface-sunken/40 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance font-serif text-[2rem] font-medium tracking-[-0.01em] text-foreground sm:text-[2.5rem]">
            Pricing that scales with your book.
          </h2>
          <p className="mt-3 text-pretty text-[1.0625rem] text-muted-foreground">
            One producer, supervised by SuretyOS, can run the book that used to need
            four. Start free for 14 days — no card required.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {TIERS.map((t) => (
            <div
              key={t.name}
              className={cn(
                "flex flex-col rounded-2xl border p-6 sm:p-7",
                t.featured
                  ? "border-confirm/40 bg-card shadow-[var(--shadow-raised)] ring-1 ring-confirm/20"
                  : "border-border bg-card shadow-[var(--shadow-card)]",
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[1.0625rem] font-semibold text-foreground">{t.name}</h3>
                {t.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-confirm-subtle px-2.5 py-1 text-[0.6875rem] font-semibold text-confirm">
                    <Sparkles className="size-3" /> Most popular
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-serif text-4xl font-medium tracking-[-0.01em] text-foreground">{t.price}</span>
                <span className="text-[0.9375rem] text-muted-foreground">{t.cadence}</span>
              </div>
              <p className="mt-2 text-pretty text-[0.875rem] leading-snug text-muted-foreground">{t.blurb}</p>
              <Link
                href="/"
                className={cn(
                  "mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-[0.9375rem] font-semibold transition-colors",
                  t.featured
                    ? "bg-confirm text-confirm-foreground hover:bg-confirm-hover"
                    : "border border-border bg-background text-foreground hover:bg-muted",
                )}
              >
                {t.cta}
              </Link>
              <ul className="mt-6 space-y-2.5">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[0.875rem] text-foreground/90">
                    <Check className="mt-0.5 size-4 shrink-0 text-confirm" strokeWidth={2.5} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-[0.8125rem] text-muted-foreground">
          <ShieldCheck className="size-4 text-confirm" />
          Every plan: a licensed producer confirms every bind. AI proposes — you confirm.
        </p>
      </div>
    </section>
  );
}

/* ---- FAQ ----------------------------------------------------------------- */

const FAQS = [
  { q: "Does SuretyOS bind or issue bonds on its own?", a: "No. SuretyOS prepares, drafts and proposes — a licensed producer confirms and signs every consequential action. The confirm step is a regulatory boundary, not a UX nicety, and it's recorded in an immutable audit log." },
  { q: "Will it connect to my AMS and carriers?", a: "Yes. SuretyOS syncs into Applied Epic, AMS360, EZLynx and Vertafore, and connects to your carrier panel — Liberty Mutual, Travelers, CNA, Merchants, RLI, The Hartford — plus submission rails like Surety2000. It works your stack; it doesn't replace it." },
  { q: "Which bond types are supported?", a: "Court & fiduciary (probate, judicial), contract (bid, performance, payment), license & permit, notary and fidelity. Each bond type is a configurable playbook — its intake form, workflow, documents and SOP." },
  { q: "How does renewals automation work?", a: "SuretyOS watches every active bond's expiry, drafts continuation certificates and invoices ahead of each anniversary, and surfaces exceptions. You bulk-confirm the clean ones in a single action — so a missed continuation never becomes an E&O event." },
  { q: "Is my agency data secure?", a: "Data is encrypted in transit and at rest, access is role-based, and every action is logged. We're pursuing SOC 2 Type II. Your AMS remains the system of record." },
  { q: "Can I try it before committing?", a: "Yes — start a 14-day free trial with no card required, or book a demo and we'll walk your own book through the seven core flows." },
];

function Faq() {
  return (
    <section id="faq" className="border-t border-border py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <h2 className="text-balance text-center font-serif text-[2rem] font-medium tracking-[-0.01em] text-foreground sm:text-[2.5rem]">
          Frequently asked questions
        </h2>
        <div className="mt-10 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {FAQS.map((f, i) => (
            <FaqItem key={i} q={f.q} a={f.a} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = React.useState(false);
  const reduce = useReducedMotion();
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-accent/30 sm:px-6"
      >
        <span className="flex-1 text-[1rem] font-medium text-foreground">{q}</span>
        <ChevronDown className={cn("size-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 text-pretty text-[0.9375rem] leading-relaxed text-muted-foreground sm:px-6">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---- Footer -------------------------------------------------------------- */

const FOOTER = [
  { title: "Product", links: ["Operator Console", "Bond Types", "Renewals", "Integrations", "Pricing"] },
  { title: "Company", links: ["About", "Careers", "Blog", "Contact"] },
  { title: "Resources", links: ["Documentation", "Surety 101", "Security", "Status"] },
  { title: "Legal", links: ["Terms", "Privacy", "DPA", "Sub-processors"] },
];

function Footer() {
  return (
    <footer className="border-t border-border bg-surface-sunken/40">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <div className="inline-flex items-center gap-2.5">
              <Image src={mark} alt="" width={28} height={28} className="rounded-[27%] ring-1 ring-black/5" />
              <span className="text-[1rem] font-semibold tracking-[-0.01em] text-foreground">
                Surety<span className="text-muted-foreground">OS</span>
              </span>
            </div>
            <p className="mt-3 text-pretty text-[0.875rem] leading-relaxed text-muted-foreground">
              The AI surety operator. AI proposes. You confirm.
            </p>
          </div>
          {FOOTER.map((col) => (
            <div key={col.title}>
              <h4 className="text-[0.75rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">{col.title}</h4>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-[0.875rem] text-foreground/80 transition-colors hover:text-foreground">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 sm:flex-row sm:items-center">
          <p className="text-[0.8125rem] text-muted-foreground">© 2026 SuretyOS · Keystone Surety Partners. All rights reserved.</p>
          <p className="text-[0.8125rem] text-muted-foreground">Made for independent surety agencies.</p>
        </div>
      </div>
    </footer>
  );
}
