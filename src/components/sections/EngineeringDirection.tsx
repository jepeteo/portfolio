import React from "react"
import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import V2SectionHead from "../ui/V2SectionHead"
import { MotionSection } from "../motion"
import { v2SecondaryButton } from "../ui/v2Styles"
import { FINTECH_SPECIALIZATION } from "../../config/publicClaims.js"

const capabilities = [
  {
    title: "Products and SaaS platforms",
    copy: "Full-stack applications with a structure clinics, teams, and businesses can keep using.",
  },
  {
    title: "Connections between systems",
    copy: "APIs and third-party services wired into a product or an existing website.",
  },
  {
    title: "Data, hosting, and infrastructure",
    copy: "Databases and the operational layer around an application, including DNS and servers.",
  },
  {
    title: "WordPress and WooCommerce engineering",
    copy: "Themes, plugins, stores, and the business-critical sites that depend on them.",
  },
  {
    title: "Security, speed, and stability",
    copy: "Hardening, performance, and reliability work as engineering practice.",
  },
  {
    title: "Automation",
    copy: "Technical problem-solving that removes repeated manual work.",
  },
]

const EngineeringDirection: React.FC = () => (
  <MotionSection
    id="engineering-direction"
    aria-labelledby="engineering-direction-heading"
    className="relative py-16 md:py-20"
  >
    <div className="container relative mx-auto max-w-6xl px-6">
      <V2SectionHead
        titleId="engineering-direction-heading"
        label="Expertise"
        title="Engineering expertise."
        copy="Technical capabilities across applications and business-critical web systems."
      />
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {capabilities.map((item) => (
          <li
            key={item.title}
            className="rounded-3xl border border-[var(--v2-line)] bg-[var(--v2-panel)] p-6"
          >
            <h3 className="m-0 font-display text-xl font-bold tracking-tight text-[var(--v2-text)]">
              {item.title}
            </h3>
            <p className="mt-3 text-[var(--v2-muted)]">{item.copy}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-3xl text-lg text-[var(--v2-muted)]">
        {FINTECH_SPECIALIZATION}
      </p>
      <Link to="/engineering" className={`${v2SecondaryButton} mt-6`}>
        Open the engineering archive
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  </MotionSection>
)

export default EngineeringDirection
