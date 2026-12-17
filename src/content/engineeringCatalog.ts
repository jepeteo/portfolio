import { FINTECH_SPECIALIZATION } from "../config/publicClaims.js"
import { caseStudyPath, featuredCaseStudies } from "./caseStudies"
import {
  allNormalizedProjects,
  engineeringTrackLabels,
  engineeringTrackOrder,
  type EngineeringTrack,
} from "./projectTaxonomy"
import {
  futureCertificateCategories,
  normalizeCertificates,
} from "./certificateModel"

export type EngineeringEntry = {
  id: string
  title: string
  summary: string
  track: EngineeringTrack
  href: string
  stack: string[]
  confidential?: boolean
  githubUrl?: string
  liveUrl?: string
}

const flagshipOrder = ["plinical", "portfolio-website", "url-shortener"]

const flagshipRank = (id: string) => {
  const index = flagshipOrder.indexOf(id)
  return index === -1 ? flagshipOrder.length : index
}

const plinicalStudy = featuredCaseStudies.find((study) => study.id === "plinical")

const plinicalEntry: EngineeringEntry | null = plinicalStudy
  ? {
      id: plinicalStudy.id,
      title: plinicalStudy.title,
      summary: plinicalStudy.problem,
      track: "applications",
      href: caseStudyPath(plinicalStudy),
      stack: plinicalStudy.stack,
    }
  : null

const portfolioStudy = featuredCaseStudies.find(
  (study) => study.id === "portfolio-website"
)

const projectEntries: EngineeringEntry[] = allNormalizedProjects()
  .filter((project) => project.engineering && project.engineeringTrack)
  .map((project) => ({
    id: project.id,
    title:
      project.id === "portfolio-website" && portfolioStudy
        ? portfolioStudy.title
        : project.title,
    summary:
      project.id === "portfolio-website" && portfolioStudy
        ? portfolioStudy.problem
        : project.description,
    track: project.engineeringTrack as EngineeringTrack,
    href: `/projects/${project.slug}`,
    stack: project.technologies,
    githubUrl: project.githubUrl,
    liveUrl: project.confidential ? undefined : project.url,
  }))

export const engineeringCatalog: EngineeringEntry[] = [
  ...(plinicalEntry ? [plinicalEntry] : []),
  ...projectEntries.filter((entry) => entry.id !== plinicalEntry?.id),
].sort((a, b) => {
  const trackDelta =
    engineeringTrackOrder.indexOf(a.track) - engineeringTrackOrder.indexOf(b.track)
  if (trackDelta !== 0) return trackDelta
  return flagshipRank(a.id) - flagshipRank(b.id) || a.title.localeCompare(b.title)
})

export const engineeringGroups = engineeringTrackOrder
  .map((track) => ({
    track,
    title: engineeringTrackLabels[track],
    items: engineeringCatalog.filter((entry) => entry.track === track),
  }))
  .filter((group) => group.items.length > 0)

const FINTECH_LEARNING_IDS = [
  "learning-csharp",
  "csharp-types-control-flow",
  "ethical-hacking-intro",
  "gdpr-compliance",
  "centos-linux",
  "javascript-ai-react-openai",
  "pm-foundations",
] as const

const certificatesById = new Map(
  normalizeCertificates().map((cert) => [cert.id, cert])
)

export const fintechLearning = FINTECH_LEARNING_IDS.map((id) =>
  certificatesById.get(id)
)
  .filter(
    (
      cert
    ): cert is NonNullable<ReturnType<typeof certificatesById.get>> =>
      Boolean(cert && cert.credentialUrl && !cert.id.startsWith("unity-"))
  )
  .slice(0, 8)

export const fintechPath = {
  title: "Fintech path",
  body: FINTECH_SPECIALIZATION,
  roadmapHeading: "Current learning roadmap",
  roadmapBody:
    "Focused learning and practical exploration while this specialization develops.",
  futureCategories: futureCertificateCategories,
}
