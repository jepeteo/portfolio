import React, { memo } from "react"
import { Link } from "react-router-dom"
import useReducedMotion from "../../hooks/useReducedMotion"
import { useAdoptedLcpHeading } from "../../hooks/useAdoptedLcpHeading"
import AnimatedTerminal from "../motion/AnimatedTerminal"
import TiltCard from "../motion/TiltCard"
import HeroSystemNodes from "./HeroSystemNodes"
import { site } from "../../config/site"
import {
  EMPLOYMENT_ENQUIRY_COPY,
  ENGINEERING_PROFILE_FOCUS,
  ENGINEERING_PROFILE_LOCATION,
} from "../../config/publicClaims.js"
import { track } from "../../utils/track"

const signals: { label: string; value: string }[] = [
  { label: "Role", value: site.title },
  {
    label: "Experience",
    value: `${site.stats.yearsExperienceLabel} years`,
  },
  { label: "Focus", value: ENGINEERING_PROFILE_FOCUS },
  { label: "Location", value: ENGINEERING_PROFILE_LOCATION },
]

const terminalLines = [
  { prompt: "$", text: "engineering --focus" },
  { text: "[OK] Application architecture" },
  { text: "[OK] APIs and integrations" },
  { text: "[OK] Security and reliability" },
  { text: "[OK] Performance optimization" },
  { text: "[OK] SaaS product development" },
]

const heroHeadingClassName =
  "font-display text-[clamp(2.6rem,7vw,5.25rem)] font-extrabold leading-[0.95] tracking-tight text-[var(--v2-text)] [text-wrap:balance]"

const IconCode: React.FC = () => (
  <svg
    className="h-4 w-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m8 8-4 4 4 4" />
    <path d="m16 8 4 4-4 4" />
  </svg>
)

const IconArrowRight: React.FC = () => (
  <svg
    className="h-4 w-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
)
const HeroDiagnosticConsole: React.FC = () => (
  <TiltCard className="group h-full" enableGlow>
    <aside
      aria-label="Engineering profile"
      className="hero-console-shimmer relative h-full overflow-hidden rounded-3xl border border-[var(--v2-line-strong)] bg-[var(--v2-panel)] shadow-[var(--v2-shadow)] backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--v2-line)] px-5 py-4 font-mono text-xs text-[var(--v2-soft)]">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--v2-soft)]/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--v2-soft)]/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--v2-soft)]/70" />
        </span>
        <span>ENGINEERING PROFILE</span>
      </div>

      <div className="p-5">
        <div className="mb-4 flex items-center gap-3">
          <span
            className="grid h-12 w-12 flex-none place-items-center rounded-2xl border border-[var(--v2-line-strong)] bg-[var(--v2-panel-2)] font-mono text-lg font-black text-[var(--v2-acid)]"
            aria-hidden="true"
          >
            TM
          </span>
          <div className="min-w-0">
            <p className="m-0 text-lg font-bold tracking-tight text-[var(--v2-text)]">
              {site.name}
            </p>
            <p className="m-0 text-sm text-[var(--v2-muted)]">
              Illustrative expertise labels.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3">
          {signals.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-[var(--v2-line)] bg-[var(--v2-panel-2)]/60 p-3"
            >
              <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--v2-soft)]">
                {s.label}
              </dt>
              <dd className="m-0 mt-1.5 text-base font-bold leading-snug tracking-tight text-[var(--v2-text)]">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>

        <AnimatedTerminal
          lines={terminalLines}
          className="mt-3 overflow-hidden rounded-2xl border border-[var(--v2-line)] bg-[#020617] p-3 font-mono text-xs leading-relaxed text-[#d9f99d]"
          ariaLabel="Illustrative engineering focus labels"
        />
        <p className="sr-only">
          These focus labels describe areas of practice. They are not live
          monitoring results.
        </p>
      </div>
    </aside>
  </TiltCard>
)

const Hero: React.FC = memo(() => {
  const prefersReducedMotion = useReducedMotion()
  const { slotRef, renderReactHeading } = useAdoptedLcpHeading(
    "hero-heading",
    heroHeadingClassName
  )

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="v2-grid-bg relative overflow-hidden pt-20 pb-12 md:pt-24 md:pb-16"
    >
      <HeroSystemNodes />

      <div className="container relative z-10">
        <div className="grid items-stretch gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div className="min-w-0">
            <ul
              className="mb-7 flex flex-wrap gap-2"
              aria-label="Availability and focus"
            >
              <li className="inline-flex items-center gap-2 rounded-full border border-[var(--v2-acid)]/45 bg-[var(--v2-panel)] px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--v2-acid)]">
                <span
                  className={`h-2 w-2 rounded-full bg-[var(--v2-ok)] ${
                    prefersReducedMotion ? "" : "animate-soft-pulse"
                  }`}
                  aria-hidden="true"
                />
                {site.availability}
              </li>
              <li className="inline-flex items-center rounded-full border border-[var(--v2-line)] bg-[var(--v2-panel)] px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--v2-muted)]">
                {site.workMode}
              </li>
              <li className="inline-flex items-center rounded-full border border-[var(--v2-line)] bg-[var(--v2-panel)] px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--v2-muted)]">
                Open to employment enquiries
              </li>
            </ul>

            <div ref={slotRef} />
            {renderReactHeading ? (
              <h1 id="hero-heading" className={heroHeadingClassName}>
                {site.title} for{" "}
                <span className="bg-[linear-gradient(120deg,var(--v2-brand),var(--v2-brand-2)_55%,var(--v2-acid))] bg-clip-text text-transparent">
                  reliable software systems.
                </span>
              </h1>
            ) : null}

            <p className="mt-5 max-w-xl text-lg text-[var(--v2-muted)] md:mt-7 md:text-xl">
              {site.name} builds full-stack applications, SaaS products, and
              business-critical websites, including WordPress and WooCommerce.
            </p>

            <div className="mt-6 flex flex-col gap-3 md:mt-8 md:flex-row md:flex-wrap">
              <Link
                to="/contact?type=engineering-contract"
                onClick={() =>
                  track("cta_click", {
                    brand: "theodorosmentis",
                    offer: "engineering-contract",
                    cta_location: "home-hero",
                    destination: "/contact",
                  })
                }
                className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--v2-acid)] px-6 py-3.5 font-bold tracking-tight text-[var(--v2-acid-ink)] shadow-[0_18px_48px_-12px_var(--v2-acid)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_56px_-10px_var(--v2-acid)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--v2-acid)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--v2-surface)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <IconCode />
                Discuss an engineering opportunity
              </Link>
              <Link
                to="/engineering"
                onClick={() =>
                  track("cta_click", {
                    brand: "theodorosmentis",
                    offer: "engineering-work",
                    cta_location: "home-hero",
                    destination: "/engineering",
                  })
                }
                className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--v2-line-strong)] bg-[var(--v2-panel)] px-6 py-3.5 font-bold tracking-tight text-[var(--v2-text)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--v2-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--v2-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--v2-surface)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                Explore my engineering work
                <IconArrowRight />
              </Link>
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Link
                to="/projects"
                onClick={() =>
                  track("cta_click", {
                    brand: "theodorosmentis",
                    offer: "selected-work",
                    cta_location: "home-hero",
                    destination: "/projects",
                  })
                }
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--v2-line-strong)] bg-[var(--v2-panel)] px-4 py-2 text-center text-sm font-bold tracking-tight text-[var(--v2-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--v2-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--v2-surface)] sm:px-5"
              >
                View portfolio projects
              </Link>
              <Link
                to="/services"
                onClick={() =>
                  track("cta_click", {
                    brand: "theodorosmentis",
                    offer: "website-help",
                    cta_location: "home-hero",
                    destination: "/services",
                  })
                }
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--v2-line-strong)] bg-[var(--v2-panel)] px-4 py-2 text-center text-sm font-bold tracking-tight text-[var(--v2-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--v2-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--v2-surface)] sm:px-5"
              >
                Website and technical support
              </Link>
              <Link
                to="/services/emergency-website-help"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--v2-line-strong)] bg-[var(--v2-panel)] px-4 py-2 text-center text-sm font-bold tracking-tight text-[var(--v2-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--v2-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--v2-surface)] sm:px-5"
              >
                Emergency website help
              </Link>
            </div>
            <p className="mt-3 max-w-xl text-sm text-[var(--v2-muted)]">
              {EMPLOYMENT_ENQUIRY_COPY}
            </p>
          </div>

          <div className="min-w-0">
            <HeroDiagnosticConsole />
          </div>
        </div>
      </div>
    </section>
  )
})

Hero.displayName = "Hero"
export default Hero
