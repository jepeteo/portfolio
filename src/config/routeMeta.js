// Single source of truth for route-level SEO metadata.
//
// Plain ESM, imported by React (typed via routeMeta.d.ts) and prerender.mjs.

import { faqPageSchema } from "../content/homeFaq.js"
import { siteGraph } from "../content/schemas/siteGraph.js"
import {
  CLINIC_PAGE_DESCRIPTION,
  PORTFOLIO_PAGE_DESCRIPTION,
  POSITIONING_DESCRIPTION,
  WORK_MODE,
} from "./publicClaims.js"

export const SITE_URL = "https://www.theodorosmentis.com"
export const SITE_EMAIL = "contact@theodorosmentis.com"
export const OG_IMAGE = `${SITE_URL}/social-card.webp`
export const OG_IMAGE_WIDTH = "1250"
export const OG_IMAGE_HEIGHT = "675"
export const SITE_NAME = "Theodoros Mentis"
export const TWITTER_CREATOR = "@jepeteo"
export const TWITTER_SITE = "@jepeteo"
export const INDEXABLE_ROBOTS = "index, follow"

const personRef = { "@id": `${SITE_URL}/#person` }

function breadcrumb(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  }
}

function serviceJsonLd({ path, name, description, serviceType }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}${path}#service`,
    name,
    description,
    url: `${SITE_URL}${path}`,
    provider: personRef,
    areaServed: { "@type": "Place", name: WORK_MODE },
    serviceType,
  }
}

/**
 * Route metadata keyed by pathname.
 */
export const routeMeta = {
  "/": {
    title: "Theodoros Mentis | Senior Full-Stack Engineer",
    description: POSITIONING_DESCRIPTION,
    canonicalPath: "/",
    ogType: "website",
    jsonLd: [],
  },
  "/services": {
    title: "Web Development & WordPress Services | Theodoros Mentis",
    description:
      "WordPress, WooCommerce, technical SEO, email/DNS, landing pages, audits and ongoing website support for small businesses and agencies.",
    canonicalPath: "/services",
    ogType: "website",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "OfferCatalog",
        "@id": `${SITE_URL}/services#catalog`,
        name: "Web Development and Technical Support Services",
        url: `${SITE_URL}/services`,
        provider: personRef,
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
      ]),
    ],
  },
  "/services/emergency-website-help": {
    title: "Emergency WordPress Help | Theodoros Mentis",
    description:
      "Urgent WordPress, WooCommerce, DNS, email and SSL fixes. Broken forms, checkout errors and critical site issues. Fixed quote before work starts.",
    canonicalPath: "/services/emergency-website-help",
    ogType: "website",
    jsonLd: [
      serviceJsonLd({
        path: "/services/emergency-website-help",
        name: "Emergency Website Help",
        description:
          "Fast help for WordPress errors, broken forms, WooCommerce checkout issues, DNS problems, email setup, SSL errors and urgent website problems.",
        serviceType: "Emergency website support",
      }),
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        {
          name: "Emergency Website Help",
          path: "/services/emergency-website-help",
        },
      ]),
    ],
  },
  "/services/technical-seo-audit": {
    title: "Technical SEO Audit | Theodoros Mentis",
    description:
      "Technical SEO audit: metadata, redirects, indexation, sitemaps, schema and migration risks. Clear priorities and fixed quote before implementation.",
    canonicalPath: "/services/technical-seo-audit",
    ogType: "website",
    jsonLd: [
      serviceJsonLd({
        path: "/services/technical-seo-audit",
        name: "Technical SEO Audit",
        description:
          "Review metadata, headings, canonical tags, indexation, sitemap, robots.txt, structured data, and technical risks.",
        serviceType: "Technical SEO audit",
      }),
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "Technical SEO Audit", path: "/services/technical-seo-audit" },
      ]),
    ],
  },
  "/services/woocommerce-checkout-fix": {
    title: "WooCommerce Checkout Fix | Theodoros Mentis",
    description:
      "WooCommerce checkout repair: payment errors, broken order flow, shipping bugs and plugin conflicts. Fixed quote before work starts.",
    canonicalPath: "/services/woocommerce-checkout-fix",
    ogType: "website",
    jsonLd: [
      serviceJsonLd({
        path: "/services/woocommerce-checkout-fix",
        name: "WooCommerce Checkout Fix",
        description:
          "Repair checkout errors, payment display issues, broken flows, validation problems, and order-related bugs.",
        serviceType: "WooCommerce checkout repair",
      }),
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        {
          name: "WooCommerce Checkout Fix",
          path: "/services/woocommerce-checkout-fix",
        },
      ]),
    ],
  },
  "/services/email-dns-outlook-fix": {
    title: "Email, DNS & Outlook Fix | Theodoros Mentis",
    description:
      "Fix business email delivery, SPF/DKIM/DMARC, DNS records, SSL and Outlook connection issues. Remote support with a fixed quote.",
    canonicalPath: "/services/email-dns-outlook-fix",
    ogType: "website",
    jsonLd: [
      serviceJsonLd({
        path: "/services/email-dns-outlook-fix",
        name: "Email, DNS and Outlook Fix",
        description:
          "Fix business email setup issues, Outlook connection problems, DNS records, SSL, domain routing, and email delivery.",
        serviceType: "Email and DNS support",
      }),
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        {
          name: "Email, DNS and Outlook Fix",
          path: "/services/email-dns-outlook-fix",
        },
      ]),
    ],
  },
  "/projects": {
    title: "Projects and Case Studies | Theodoros Mentis",
    description:
      "Engineering case studies, client websites, WordPress and WooCommerce work, React apps, and technical support examples.",
    canonicalPath: "/projects",
    ogType: "website",
    jsonLd: [
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/projects#list`,
        name: "Featured case studies",
        numberOfItems: 3,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Plinical",
            url: `${SITE_URL}/projects/plinical`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "theodorosmentis.com",
            url: `${SITE_URL}/projects/portfolio-website`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Stoney Holiday Lets",
            url: `${SITE_URL}/projects/stoney-holiday-lets`,
          },
        ],
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
      ]),
    ],
  },
  "/projects/plinical": {
    title: "Plinical | Theodoros Mentis",
    description: CLINIC_PAGE_DESCRIPTION,
    canonicalPath: "/projects/plinical",
    ogType: "article",
    jsonLd: [
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/projects/plinical#work`,
        name: "Plinical",
        description: CLINIC_PAGE_DESCRIPTION,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        author: personRef,
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
        { name: "Plinical", path: "/projects/plinical" },
      ]),
    ],
  },
  "/projects/portfolio-website": {
    title: "theodorosmentis.com | Theodoros Mentis",
    description: PORTFOLIO_PAGE_DESCRIPTION,
    canonicalPath: "/projects/portfolio-website",
    ogType: "article",
    jsonLd: [
      {
        "@type": "CreativeWork",
        "@id": `${SITE_URL}/projects/portfolio-website#work`,
        name: "theodorosmentis.com",
        description: PORTFOLIO_PAGE_DESCRIPTION,
        url: SITE_URL,
        author: personRef,
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
        { name: "theodorosmentis.com", path: "/projects/portfolio-website" },
      ]),
    ],
  },
  "/projects/stoney-holiday-lets": {
    title: "Stoney Holiday Lets | Theodoros Mentis",
    description:
      "WordPress holiday-let website for The Lodge and The Nook, with booking-focused structure, responsive design and technical SEO foundations.",
    canonicalPath: "/projects/stoney-holiday-lets",
    ogType: "article",
    ogImage: `${SITE_URL}/images/projects/stoneyholidaylets.webp`,
    ogImageWidth: "1280",
    ogImageHeight: "720",
    jsonLd: [
      {
        "@type": "CreativeWork",
        "@id": `${SITE_URL}/projects/stoney-holiday-lets#work`,
        name: "Stoney Holiday Lets",
        description:
          "WordPress holiday-let website for The Lodge and The Nook, with booking-focused structure, responsive design and technical SEO foundations.",
        url: "https://www.stoneyholidaylets.co.uk/",
        author: personRef,
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
        { name: "Stoney Holiday Lets", path: "/projects/stoney-holiday-lets" },
      ]),
    ],
  },
  "/engineering": {
    title: "Engineering and Labs | Theodoros Mentis",
    description:
      "Applications, SaaS products, APIs, tools, and technical experiments from a Senior Full-Stack Engineer.",
    canonicalPath: "/engineering",
    ogType: "website",
    jsonLd: [
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/engineering#list`,
        name: "Public engineering work",
        numberOfItems: 5,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Plinical",
            url: `${SITE_URL}/projects/plinical`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "theodorosmentis.com",
            url: `${SITE_URL}/projects/portfolio-website`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "URL Shortener - Mikrouli.link",
            url: `${SITE_URL}/projects/url-shortener`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: "JepeNotes - React Notes App",
            url: `${SITE_URL}/projects/notes-app`,
          },
          {
            "@type": "ListItem",
            position: 5,
            name: "React Color Palette Generator",
            url: `${SITE_URL}/projects/color-palette-generator`,
          },
        ],
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Engineering", path: "/engineering" },
      ]),
    ],
  },
  "/experience": {
    title: "Experience | Theodoros Mentis",
    description:
      "Professional timeline: freelance web development alongside employment in WordPress, WooCommerce, infrastructure, and server administration.",
    canonicalPath: "/experience",
    ogType: "profile",
    jsonLd: [
      {
        "@type": "Occupation",
        "@id": `${SITE_URL}/experience#occupation`,
        name: "Senior Full-Stack Engineer",
        occupationLocation: {
          "@type": "City",
          name: "Berlin",
        },
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Experience", path: "/experience" },
      ]),
    ],
  },
  "/certifications": {
    title: "Certifications | Theodoros Mentis",
    description:
      "Verified professional certificates across frontend, backend, AI, project management, security, and related topics.",
    canonicalPath: "/certifications",
    ogType: "website",
    jsonLd: [
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/certifications#list`,
        name: "Public certifications",
        numberOfItems: 69,
        description:
          "69 public credentials across engineering, delivery, AI, security and emerging financial technology.",
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Certifications", path: "/certifications" },
      ]),
    ],
  },
  "/about": {
    title: "About | Theodoros Mentis",
    description:
      "Berlin-based Senior Full-Stack Engineer for applications, SaaS products, APIs, WordPress, infrastructure, and a developing fintech focus.",
    canonicalPath: "/about",
    ogType: "profile",
    jsonLd: [
      faqPageSchema(),
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/about#profile`,
        url: `${SITE_URL}/about`,
        name: "About Theodoros Mentis",
        mainEntity: personRef,
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "About", path: "/about" },
      ]),
    ],
  },
  "/contact": {
    title: "Contact | Theodoros Mentis",
    description:
      "Request a quote or emergency website help. Name, email, and a short description of the problem is enough to start.",
    canonicalPath: "/contact",
    ogType: "website",
    jsonLd: [
      {
        "@type": "ContactPage",
        "@id": `${SITE_URL}/contact#page`,
        url: `${SITE_URL}/contact`,
        name: "Contact Theodoros Mentis",
        mainEntity: personRef,
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ]),
    ],
  },
  "/privacy": {
    title: "Privacy Notice | Theodoros Mentis",
    description:
      "How this site handles contact enquiries, a short-lived form cookie, and Vercel Web Analytics.",
    canonicalPath: "/privacy",
    ogType: "website",
    jsonLd: [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/privacy#page`,
        url: `${SITE_URL}/privacy`,
        name: "Privacy notice",
        description:
          "How this site handles contact enquiries, a short-lived form cookie, and Vercel Web Analytics.",
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Privacy notice", path: "/privacy" },
      ]),
    ],
  },
  "/impressum": {
    title: "Impressum | Theodoros Mentis",
    description:
      "Legal notice for MTX Studio Ltd and Theodoros Mentis, including the company address and contact email.",
    canonicalPath: "/impressum",
    ogType: "website",
    jsonLd: [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/impressum#page`,
        url: `${SITE_URL}/impressum`,
        name: "Impressum",
        description:
          "Legal notice for MTX Studio Ltd and Theodoros Mentis, including the company address and contact email.",
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Impressum", path: "/impressum" },
      ]),
    ],
  },
}

export const prerenderRoutes = Object.keys(routeMeta)

export function absoluteUrl(canonicalPath) {
  if (canonicalPath === "/") return `${SITE_URL}/`
  return `${SITE_URL}${canonicalPath}`
}

/** Merged site graph + route-specific JSON-LD for prerender injection. */
export function buildRouteJsonLd(route) {
  const meta = routeMeta[route]
  if (!meta) return siteGraph

  const stripContext = (node) => {
    if (!node || typeof node !== "object") return node
    const { "@context": _ctx, ...rest } = node
    return rest
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      ...siteGraph["@graph"],
      ...meta.jsonLd.map(stripContext),
    ],
  }
}

/** Archive project pages that are not in routeMeta still get a small CreativeWork node. */
export function buildProjectPageJsonLd({ name, description, path }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...siteGraph["@graph"],
      {
        "@type": "CreativeWork",
        name,
        description,
        url: `${SITE_URL}${path}`,
        author: personRef,
      },
    ],
  }
}
