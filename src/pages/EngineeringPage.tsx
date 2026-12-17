import React from "react"
import { Download } from "lucide-react"
import V2PageHero from "../components/ui/V2PageHero"
import EngineeringCatalog from "../components/sections/EngineeringCatalog"
import { v2SecondaryButton } from "../components/ui/v2Styles"
import { useRoutePageMeta } from "../hooks/useRoutePageMeta"
import { site } from "../config/site"

const EngineeringPage: React.FC = () => {
  useRoutePageMeta("/engineering")

  return (
    <div>
      <V2PageHero
        id="engineering-hero"
        eyebrow="Engineering"
        title="Applications, SaaS products, and technical experiments."
        subtitle="Verified technical work: multi-tenant products, React and TypeScript tools, and public experiments."
      >
        <a
          href={site.cvPath}
          download={site.cvDownloadName}
          target="_blank"
          rel="noopener noreferrer"
          className={v2SecondaryButton}
        >
          <Download className="h-5 w-5" aria-hidden="true" />
          Download CV
        </a>
      </V2PageHero>
      <EngineeringCatalog />
    </div>
  )
}

export default EngineeringPage
