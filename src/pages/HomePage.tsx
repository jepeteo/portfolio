import React, { Suspense, lazy, useEffect, useState } from "react"
import Hero from "../components/sections/Hero"
import {
  homeBelowFoldOrder,
  type HomeBelowFoldId,
} from "../content/homeSectionOrder"
import { useEnhancedSEO, defaultSEOConfig } from "../utils/enhancedSEO"

const ProofHighlights = lazy(
  () => import("../components/sections/ProofHighlights")
)
const ServicePaths = lazy(() => import("../components/sections/ServicePaths"))
const FeaturedCaseStudies = lazy(
  () => import("../components/sections/FeaturedCaseStudies")
)
const EngineeringDirection = lazy(
  () => import("../components/sections/EngineeringDirection")
)
const ProcessSection = lazy(
  () => import("../components/sections/ProcessSection")
)
const ExperiencePreview = lazy(
  () => import("../components/sections/ExperiencePreview")
)
const CertificationsPreview = lazy(
  () => import("../components/sections/CertificationsPreview")
)
const ContactCTA = lazy(() => import("../components/sections/ContactCTA"))

const belowFoldSections: Record<
  HomeBelowFoldId,
  React.LazyExoticComponent<React.FC>
> = {
  proof: ProofHighlights,
  "featured-case-studies": FeaturedCaseStudies,
  "engineering-direction": EngineeringDirection,
  "service-paths": ServicePaths,
  "experience-preview": ExperiencePreview,
  process: ProcessSection,
  "certificates-preview": CertificationsPreview,
  "contact-cta": ContactCTA,
}

const HomeBelowFold: React.FC = () => (
  <>
    {homeBelowFoldOrder.map((id) => {
      const Section = belowFoldSections[id]
      return <Section key={id} />
    })}
  </>
)

const homeBelowFoldId = "home-below-fold"

function shouldRenderHomeBelowFold() {
  // The static build includes the sections. Dev and client-side visits
  // start without them and reveal after the hero paints.
  if (typeof document === "undefined") return true
  return document.getElementById(homeBelowFoldId) !== null
}

const HomePage: React.FC = () => {
  const [showBelowFold, setShowBelowFold] = useState(shouldRenderHomeBelowFold)

  // Paint the LCP hero first; defer the rest of the homepage until after the
  // next frame (or idle) so framer-motion sections do not compete with H1.
  useEffect(() => {
    let cancelled = false
    const reveal = () => {
      if (!cancelled) setShowBelowFold(true)
    }

    const win = window as Window &
      typeof globalThis & {
        requestIdleCallback?: (
          cb: IdleRequestCallback,
          opts?: IdleRequestOptions
        ) => number
        cancelIdleCallback?: (id: number) => void
      }

    if (typeof win.requestIdleCallback === "function") {
      const idleId = win.requestIdleCallback(reveal, { timeout: 400 })
      return () => {
        cancelled = true
        win.cancelIdleCallback?.(idleId)
      }
    }

    const frameId = requestAnimationFrame(() => {
      setTimeout(reveal, 0)
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frameId)
    }
  }, [])

  useEnhancedSEO(defaultSEOConfig)

  return (
    <>
      <Hero />
      {showBelowFold ? (
        <div id={homeBelowFoldId}>
          <Suspense fallback={null}>
            <HomeBelowFold />
          </Suspense>
        </div>
      ) : null}
    </>
  )
}

export default HomePage
