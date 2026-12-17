// Global JSON-LD entity graph. Plain ESM for prerender + React imports.
// Person and ProfessionalService are defined only here. Route JSON-LD merges this graph.
// areaServed, sameAs, and career wording come from publicClaims.js.

import {
  APPROVED_SAME_AS,
  KNOWS_ABOUT,
  POSITIONING_DESCRIPTION,
  WORK_MODE,
} from "../../config/publicClaims.js"

const SITE_URL = "https://www.theodorosmentis.com"
const SITE_EMAIL = "contact@theodorosmentis.com"
const OG_IMAGE = `${SITE_URL}/social-card.webp`
const SITE_NAME = "Theodoros Mentis"

const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`
const SERVICE_ID = `${SITE_URL}/#service`

const PERSON_IMAGE = `${SITE_URL}/images/teo-square.webp`

const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: SITE_NAME,
  alternateName: "Theodore Mentis",
  url: SITE_URL,
  image: {
    "@type": "ImageObject",
    url: PERSON_IMAGE,
    width: 800,
    height: 800,
  },
  sameAs: APPROVED_SAME_AS,
  jobTitle: "Senior Full-Stack Engineer",
  description: POSITIONING_DESCRIPTION,
  email: SITE_EMAIL,
  nationality: "Greek",
  address: {
    "@type": "PostalAddress",
    addressCountry: "DE",
    addressLocality: "Berlin",
  },
  knowsAbout: KNOWS_ABOUT,
}

const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: `${SITE_NAME}: Senior Full-Stack Engineer`,
  description: POSITIONING_DESCRIPTION,
  inLanguage: "en-US",
  publisher: { "@id": PERSON_ID },
}

const professionalService = {
  "@type": "ProfessionalService",
  "@id": SERVICE_ID,
  name: `${SITE_NAME}: Web Development & Technical Support`,
  url: `${SITE_URL}/services`,
  image: OG_IMAGE,
  email: SITE_EMAIL,
  priceRange: "€€",
  provider: { "@id": PERSON_ID },
  areaServed: { "@type": "Place", name: WORK_MODE },
  address: {
    "@type": "PostalAddress",
    addressCountry: "DE",
    addressLocality: "Berlin",
  },
  serviceType: [
    "WordPress development",
    "WooCommerce support",
    "Website speed optimization",
    "Technical SEO",
    "Email, DNS and domain support",
    "Website maintenance",
  ],
}

export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [website, person, professionalService],
}

export const siteGraphEntities = { person, website, professionalService, PERSON_ID }
