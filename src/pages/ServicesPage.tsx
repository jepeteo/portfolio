import React from "react"
import { Link } from "react-router-dom"
import { useRoutePageMeta } from "../hooks/useRoutePageMeta"
import FeaturedServices from "../components/services/FeaturedServices"
import ServiceCategorySection from "../components/services/ServiceCategorySection"
import EmergencyHelpCTA from "../components/services/EmergencyHelpCTA"
import V2PageHero from "../components/ui/V2PageHero"
import V2SectionHead from "../components/ui/V2SectionHead"
import { v2PrimaryButton, v2SecondaryButton, v2Panel } from "../components/ui/v2Styles"
import { typicalRescueEngagement } from "../content/caseStudies"
import { serviceBrandLinks } from "../content/brandLinks"
import { servicePaths, categoriesForPath } from "../content/services"
import { track } from "../utils/track"

const howIWorkSteps = [
  {
    title: "Understand the problem",
    description:
      "You share the website URL, symptoms, and business impact so I can focus on what matters.",
  },
  {
    title: "Confirm scope and quote",
    description:
      "I review the issue, clarify what is included, and provide a fixed quote before work starts.",
  },
  {
    title: "Deliver with clarity",
    description:
      "I fix, improve, or build the agreed work and send a clear summary of what changed.",
  },
]

const ServicesPage: React.FC = () => {
  useRoutePageMeta("/services")

  return (
    <div>
      <V2PageHero
        id="services-hero"
        eyebrow="Services"
        title="Practical web development, WordPress, SEO and technical support."
        subtitle="I help small businesses, agencies, and independent professionals fix website problems, improve performance, launch better pages, and build reliable digital systems."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to="/contact?type=not-sure" className={v2PrimaryButton}>
            Request a quote
          </Link>
          <Link
            to="/services/emergency-website-help"
            className={v2SecondaryButton}
          >
            View emergency help
          </Link>
        </div>
      </V2PageHero>

      <div className="container mx-auto max-w-6xl space-y-20 px-6 py-16 md:py-20">
        <section aria-labelledby="brand-strip-heading" className={v2Panel + " p-6 md:p-8"}>
          <h2
            id="brand-strip-heading"
            className="m-0 font-display text-xl font-bold tracking-tight text-[var(--v2-text)]"
          >
            Related sites
          </h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {serviceBrandLinks.map((link) => (
              <li key={link.brand}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    track("cross_brand_click", {
                      brand: link.brand,
                      offer: link.brand,
                      cta_location: "services-brand-strip",
                      destination: link.href,
                    })
                  }
                  className="block rounded-2xl border border-[var(--v2-line)] bg-[var(--v2-panel-2)] p-4 text-[var(--v2-text)] hover:border-[var(--v2-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--v2-brand)]"
                >
                  <span className="block text-sm text-[var(--v2-muted)]">
                    {link.audience}
                  </span>
                  <span className="mt-1 block font-bold">{link.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <FeaturedServices />

        <section aria-labelledby="all-services-heading">
          <V2SectionHead
            titleId="all-services-heading"
            label="Full catalog"
            title="Rescue, improve, or build."
            copy="Pick a path, then open the category you need. Prices stay on each service. Emergency help is always one click away."
          />
          <div className="space-y-12">
            {servicePaths.map((path) => (
              <section
                key={path.id}
                id={path.id}
                aria-labelledby={`${path.id}-heading`}
              >
                <h3
                  id={`${path.id}-heading`}
                  className="font-display text-2xl font-bold tracking-tight text-[var(--v2-text)]"
                >
                  {path.title}
                </h3>
                <p className="mt-2 mb-6 max-w-3xl text-[var(--v2-muted)]">
                  {path.intro}
                </p>
                {path.id === "rescue" ? (
                  <aside
                    className={`${v2Panel} mb-6 p-6`}
                    aria-labelledby="typical-rescue-heading"
                  >
                    <p className="m-0 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--v2-acid)]">
                      {typicalRescueEngagement.label}
                    </p>
                    <h4
                      id="typical-rescue-heading"
                      className="mt-2 font-display text-xl font-bold tracking-tight text-[var(--v2-text)]"
                    >
                      {typicalRescueEngagement.title}
                    </h4>
                    <p className="mt-3 text-sm text-[var(--v2-muted)]">
                      {typicalRescueEngagement.problem}
                    </p>
                    <p className="mt-2 text-sm text-[var(--v2-muted)]">
                      {typicalRescueEngagement.approach}
                    </p>
                    <p className="mt-3 text-xs text-[var(--v2-soft)]">
                      {typicalRescueEngagement.note}
                    </p>
                  </aside>
                ) : null}
                <div className="space-y-4">
                  {categoriesForPath(path.id).map((category) => (
                    <ServiceCategorySection
                      key={category.id}
                      category={category}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>

        <section aria-labelledby="how-i-work-heading">
          <V2SectionHead
            titleId="how-i-work-heading"
            label="How I work"
            title="Clear scope before any code."
          />
          <ol className="grid gap-4 md:grid-cols-3">
            {howIWorkSteps.map((step, index) => (
              <li key={step.title} className={`${v2Panel} p-6`}>
                <span
                  className="font-mono text-xs font-black tracking-[0.08em] text-[var(--v2-acid)]"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mb-2 mt-6 text-lg font-bold tracking-tight text-[var(--v2-text)]">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--v2-muted)]">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="related-proof-heading">
          <div className={`${v2Panel} p-8`}>
            <h2
              id="related-proof-heading"
              className="m-0 font-display text-2xl font-bold tracking-tight text-[var(--v2-text)] md:text-3xl"
            >
              Proof and related projects
            </h2>
            <p className="mt-3 mb-6 max-w-2xl text-lg text-[var(--v2-muted)]">
              See how these services show up in real client work across WordPress,
              Next.js, and internal tools.
            </p>
            <Link
              to="/projects"
              className="inline-flex rounded-sm font-bold text-[var(--v2-brand)] transition-transform hover:translate-x-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--v2-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--v2-surface)] motion-reduce:transition-none motion-reduce:hover:translate-x-0"
            >
              View portfolio projects →
            </Link>
          </div>
        </section>

        <EmergencyHelpCTA
          title="Ready to discuss a project?"
          description="Tell me what you need, your timeline, and your website URL. I will reply with a clear scope and quote."
          primaryLabel="Request a quote"
          primaryHref="/contact?type=not-sure"
          secondaryLabel="Emergency help"
          secondaryHref="/services/emergency-website-help"
        />
      </div>
    </div>
  )
}

export default ServicesPage
