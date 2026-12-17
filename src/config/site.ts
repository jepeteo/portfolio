import { SITE_URL, SITE_EMAIL } from "./routeMeta.js"
import {
  APPROVED_SAME_AS,
  AVAILABILITY_LABEL,
  KNOWS_ABOUT,
  MTX_CARD_DESCRIPTION,
  MTX_RELATIONSHIP_COPY,
  POSITIONING_DESCRIPTION,
  PROJECT_COUNT,
  PROJECT_COUNT_LABEL,
  PROJECT_COUNT_PHRASE,
  WORK_MODE,
  YEARS_EXPERIENCE,
  YEARS_LABEL,
  YEARS_SENTENCE,
} from "./publicClaims.js"

/**
 * Canonical public identity. UI should import this instead of hardcoding
 * name, counts, email, availability, or profile URLs.
 *
 * Claim values live in publicClaims.js so prerender (plain Node) and React
 * share one module. Do not copy them into pages, FAQ, or JSON-LD.
 *
 * Count map (do not mix these in copy):
 * - Career total: YEARS_LABEL (professional web work since 2010).
 * - YEARS_SENTENCE is the only longer years statement.
 * - PROJECT_COUNT_PHRASE is websites built or maintained, not a client count.
 * - Client count is removed. There is no approved source for one.
 * - Listed WordPress archive length is the JSON file, not the career total.
 * - Per-role durations in jobExperience.json are role spans, not the career total.
 * - MTX Studio uses MTX_RELATIONSHIP_COPY. It is not a client project.
 */
export const site = {
  name: "Theodoros Mentis",
  alternateName: "Theodore Mentis",
  title: "Senior Full-Stack Engineer",
  email: SITE_EMAIL,
  url: SITE_URL,
  locale: "en-US",
  location: {
    city: "Berlin",
    region: "Berlin",
    country: "Germany",
    label: "Berlin, Germany",
  },
  originCountry: "GR",
  social: {
    github: APPROVED_SAME_AS[0],
    linkedin: APPROVED_SAME_AS[1],
  },
  ogImageSocial: "/social-card.webp",
  personImage: "/images/teo-square.webp",
  twitterCreator: "@jepeteo",
  availability: AVAILABILITY_LABEL,
  workMode: WORK_MODE,
  yearsSentence: YEARS_SENTENCE,
  mtxRelationship: MTX_RELATIONSHIP_COPY,
  mtxCardDescription: MTX_CARD_DESCRIPTION,
  cvPath: "/cv/Theodoros-Mentis-CV.pdf",
  cvDownloadName: "Theodoros_Mentis_CV_EN.pdf",
  stats: {
    yearsExperience: YEARS_EXPERIENCE,
    yearsExperienceLabel: YEARS_LABEL,
    projectCount: PROJECT_COUNT,
    projectCountLabel: PROJECT_COUNT_LABEL,
    projectCountPhrase: PROJECT_COUNT_PHRASE,
  },
  description: POSITIONING_DESCRIPTION,
  shortDescription:
    "Senior Full-Stack Engineer for reliable software systems, SaaS products, and business-critical websites.",
  keywords: [
    "senior full-stack engineer",
    "saas development",
    "application architecture",
    "api integration",
    "wordpress developer",
    "woocommerce",
    "react developer",
    "technical seo",
    "berlin developer",
    "theodoros mentis",
  ],
  knowsAbout: KNOWS_ABOUT,
} as const
