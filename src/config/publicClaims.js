/**
 * Owner-approved public claims.
 *
 * Plain ESM so the React app and the Node prerender share one module.
 * src/config/site.ts re-exports these for UI. Do not copy the strings.
 * index.html cannot import this module, so its homepage description meta
 * must match POSITIONING_DESCRIPTION exactly.
 *
 * Clinic status and the Techverse domain were confirmed for the public site:
 * Plinical is a launched SaaS product, and Techverse is https://techverse.gr.
 */

export const YEARS_LABEL = "16+"
export const YEARS_EXPERIENCE = 16
export const YEARS_SENTENCE =
  "Building for the web since 2005, professionally since 2010, with WordPress since 2007."

export const PROJECT_COUNT = 400
export const PROJECT_COUNT_LABEL = "400+"
export const PROJECT_COUNT_PHRASE = "400+ websites built or maintained"

export const AVAILABILITY_LABEL = "Available for selected contract work"
export const WORK_MODE = "Berlin, remote across Europe"

export const MTX_RELATIONSHIP_COPY =
  "Co-founder and Technical Director of MTX Studio Ltd, a UK web studio."
export const MTX_CARD_DESCRIPTION =
  "Co-founder and Technical Director of MTX Studio Ltd, a UK web studio. The studio site covers custom web design and managed hosting."

export const CLINIC_PROJECT_TYPE = "Staff-focused clinic management SaaS"
export const CLINIC_STATUS =
  "Publicly launched. Marketing information is public, and the app is authenticated."
export const CLINIC_BOUNDARY =
  "Public product and marketing information is described here. Authenticated app functionality, implementation detail, and customer data stay confidential."
export const CLINIC_PAGE_DESCRIPTION =
  "Publicly launched, staff-focused clinic management SaaS that centralizes clinical and administrative workflows in a multi-tenant application."
export const PORTFOLIO_PAGE_DESCRIPTION =
  "Case study of this site: static HTML prerendering, client hydration, a Turnstile and Resend contact API with rate limiting, and Vitest and Playwright checks."

export const RESPONSE_COPY = "I reply as soon as I can."
export const NO_SECRETS_COPY =
  "Never send passwords or secrets through this form or by email; access is arranged separately."

export const TECHVERSE_URL = "https://techverse.gr"

export const FINTECH_SPECIALIZATION =
  "Currently expanding my engineering expertise into fintech and financial systems."
export const EMPLOYMENT_ENQUIRY_COPY =
  "Engineering contracts and employment enquiries are both welcome."
export const POSITIONING_DESCRIPTION =
  "Senior Full-Stack Engineer for applications, SaaS products, APIs, and business-critical web systems. Berlin-based, expanding into fintech."
export const ENGINEERING_PROFILE_FOCUS = "Reliable software systems"
export const ENGINEERING_PROFILE_LOCATION = "Berlin / Remote Europe"

export const KNOWS_ABOUT = [
  "Full-Stack Development",
  "SaaS Product Development",
  "Application Architecture",
  "API Integration",
  "WordPress Development",
  "WooCommerce",
  "React",
  "TypeScript",
  "Databases",
  "Web Security",
  "Website Performance",
  "Technical SEO",
]

export const APPROVED_SAME_AS = [
  "https://github.com/jepeteo",
  "https://www.linkedin.com/in/thmentis/",
]
