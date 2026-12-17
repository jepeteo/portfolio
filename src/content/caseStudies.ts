import {
  CLINIC_BOUNDARY,
  CLINIC_PROJECT_TYPE,
  CLINIC_STATUS,
} from "../config/publicClaims.js"

export type CaseStudyLabel =
  | "Client"
  | "Personal"
  | "WordPress"
  | "Web App"
  | "Technical Fix"

export type CaseStudy = {
  id: string
  title: string
  label: CaseStudyLabel
  problem: string
  approach: string
  outcome?: string
  stack: string[]
  url?: string
  githubUrl?: string
  imageSlug?: string
  sourceProjectId?: string
  context?: string
  responsibility?: string
  constraints?: string
  solution?: string
  technicalContribution?: string
  relatedServiceIds?: string[]
  confidential?: boolean
  projectType?: string
  status?: string
  /** Published URL slug. Defaults to id. Frozen once a page is public. */
  slug?: string
  engineeringDecisions?: string
  capabilities?: string[]
  lessons?: string
}

export const projectImageSrc = (imageSlug?: string) =>
  imageSlug ? `/images/projects/${imageSlug}.webp` : undefined

/** Responsive candidates for project screenshots (primary + optional variants). */
export const projectImageSrcSet = (imageSlug?: string) => {
  if (!imageSlug) return undefined
  const base = `/images/projects/${imageSlug}`
  return `${base}-480.webp 480w, ${base}-768.webp 768w, ${base}.webp 1280w`
}

export const projectImageSizes =
  "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 640px"

/**
 * Featured case studies for the homepage.
 * Only named, verified work. Do not add composite examples here.
 */
export const caseStudySlug = (study: Pick<CaseStudy, "id" | "slug">) =>
  study.slug || study.id

export const caseStudyPath = (study: Pick<CaseStudy, "id" | "slug">) =>
  `/projects/${caseStudySlug(study)}`

/**
 * Published paths that moved. The HTTP 308 lives in vercel.json and must
 * match this list. The SPA redirects the same paths so preview and in-app
 * visits do not render a second canonical.
 */
export const permanentProjectRedirects = [
  {
    source: "/projects/mtx-clinic-app",
    destination: "/projects/plinical",
    status: 308 as const,
  },
] as const

export const featuredCaseStudies: CaseStudy[] = [
  {
    id: "plinical",
    slug: "plinical",
    title: "Plinical",
    label: "Web App",
    projectType: CLINIC_PROJECT_TYPE,
    status: CLINIC_STATUS,
    context:
      "Plinical is the staff-focused clinic management SaaS built at MTX Studio Ltd, where Theodoros Mentis is co-founder and Technical Director.",
    problem:
      "Clinic teams needed one staff-focused system for clinical and administrative work, instead of spreadsheets and disconnected tools.",
    engineeringDecisions:
      "The application is multi-tenant and centralizes clinical and administrative workflows for authenticated staff. Access is role-based. The public stack is Next.js, TypeScript, and Tailwind.",
    capabilities: [
      "Staff-focused clinical and administrative workflows in one system",
      "Multi-tenant clinic management",
      "Role-based access for authenticated staff",
    ],
    approach:
      "Built a publicly launched, multi-tenant clinic management SaaS that centralizes those workflows for authenticated staff.",
    responsibility:
      "Architecture and implementation of the multi-tenant clinic management platform.",
    constraints: CLINIC_BOUNDARY,
    outcome:
      "Plinical is publicly launched. Usage and customer figures are omitted from this page.",
    lessons:
      "This page stays on the product facts already published on the site. Authenticated screens and customer data stay off it.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Role-based access"],
    sourceProjectId: "plinical",
  },
  {
    id: "portfolio-website",
    slug: "portfolio-website",
    title: "theodorosmentis.com",
    label: "Web App",
    projectType: "Personal site and engineering portfolio",
    status: "Live",
    context:
      "theodorosmentis.com is this repository: the public site for Theodoros Mentis.",
    problem:
      "The site has to ship the real page in the first HTML response, accept contact messages without exposing the inbox, and keep the mobile navigation usable from the keyboard.",
    engineeringDecisions:
      "Vite produces a client bundle and a server render. scripts/prerender.mjs writes each public route into the root element, including that route's title, description, canonical, and JSON-LD. The browser calls hydrateRoot when the root already has children, after the route's chunks have loaded, so the prerendered markup is not swapped for an empty fallback.\n\nThe contact form posts to a serverless function that accepts only POST from the site's own origins, checks a CSRF token, rate-limits by request fingerprint, verifies a Cloudflare Turnstile token, rejects honeypot and other bot-like submissions, validates the fields, and sends the message with Resend.\n\nvercel.json sends a Content-Security-Policy (default-src 'self', with Cloudflare Turnstile and Vercel Analytics allowed) plus frame, MIME, referrer, HSTS, and isolation headers. The browser enforces that policy.\n\nWhile the mobile menu is open, the rest of the page is marked inert, keyboard focus stays inside the menu, and Escape closes it.\n\nVercel Web Analytics loads on theodorosmentis.com. Custom events pass an allowlist and keep at most two sanitized properties. Vitest covers unit checks. Playwright runs against a production preview.",
    capabilities: [
      "Static HTML for each public route, hydrated in the browser",
      "Serverless contact API with Turnstile, CSRF, rate limiting, and Resend",
      "Enforced content security policy and related response headers",
      "Mobile navigation that traps keyboard focus",
      "Allowlisted Vercel Web Analytics custom events",
      "Vitest unit tests and Playwright checks on the production preview",
    ],
    approach:
      "Prerender the public routes, hydrate them, and put the contact form behind the serverless checks above.",
    responsibility:
      "Architecture, implementation, and the automated checks for this site.",
    outcome:
      "The site is live at theodorosmentis.com. This page does not publish traffic or performance scores.",
    stack: ["React", "TypeScript", "Vite", "react-router", "Tailwind CSS", "Vercel"],
    url: "https://theodorosmentis.com/",
    githubUrl: "https://github.com/jepeteo/portfolio",
    sourceProjectId: "portfolio-website",
  },
  {
    id: "stoney-holiday-lets",
    title: "Stoney Holiday Lets",
    label: "WordPress",
    projectType: "Client WordPress website",
    problem:
      "Holiday let business needed a trustworthy booking-focused site for The Lodge and The Nook, with clear property info, direct enquiries, and a polished countryside brand.",
    approach:
      "Delivered a WordPress site with property-led structure, mobile-first layout, booking CTAs, and technical SEO foundations for local search.",
    outcome:
      "Live site presenting both properties clearly, supporting direct bookings and giving the business a stable platform to maintain.",
    stack: ["WordPress", "PHP", "Responsive UI", "Technical SEO"],
    solution:
      "Delivered a WordPress site with property-led structure, mobile-first layout, booking CTAs, and technical SEO foundations for local search.",
    responsibility: "WordPress implementation, structure, and technical SEO foundations.",
    url: "https://www.stoneyholidaylets.co.uk/",
    imageSlug: "stoneyholidaylets",
    sourceProjectId: "stoney-holiday-lets",
  },
]

export const typicalRescueEngagement = {
  title: "Typical rescue engagement",
  label: "Typical workflow",
  problem:
    "After a migration, a business site can arrive with broken forms, incorrect DNS records, email that never reaches the inbox, and redirect gaps that put rankings at risk.",
  approach:
    "Audit DNS, SPF, DKIM and DMARC, repair mail routing, fix redirect chains and metadata, and document every change before touching production.",
  outcome:
    "Working contact flow, correct email delivery, clean redirects, and a plain-English summary the client can hand to their team.",
  stack: ["DNS", "Email", "Technical SEO", "WordPress", "Cloudflare"],
  note: "This describes a typical rescue workflow. It is not a named client case study.",
}

export const caseStudyBySlug = (slug: string) =>
  featuredCaseStudies.find(
    (study) => caseStudySlug(study) === slug || study.id === slug
  )

export const caseStudyById = (id: string) =>
  featuredCaseStudies.find((study) => study.id === id)

export const adjacentCaseStudies = (id: string) => {
  const index = featuredCaseStudies.findIndex((study) => study.id === id)
  if (index === -1) return { previous: undefined, next: undefined }
  return {
    previous: featuredCaseStudies[index - 1],
    next: featuredCaseStudies[index + 1],
  }
}
