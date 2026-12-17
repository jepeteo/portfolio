// Validates SEO build artifacts: sitemap.xml, robots.txt, and prerendered HTML.

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import {
  SITE_URL,
  OG_IMAGE,
  routeMeta,
  prerenderRoutes,
  absoluteUrl,
} from "../src/config/routeMeta.js"
import { homeFaq } from "../src/content/homeFaq.js"
import { listPublicProjectPages } from "./listPublicProjectPages.mjs"
import { collectStaticContentErrors } from "./check-static-content.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, "..")
const errors = []

function locsFrom(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
}

function validateSitemapFile(file, label) {
  const xml = fs.readFileSync(file, "utf8")
  const locs = locsFrom(xml)
  const lastmods = [
    ...xml.matchAll(/<lastmod>([^<]*)<\/lastmod>/g),
  ].map((m) => m[1].trim())

  if (new Set(locs).size !== locs.length) {
    errors.push(`${label}: duplicate <loc> entries`)
  }

  if (locs.length !== lastmods.length) {
    errors.push(`${label}: every URL needs a lastmod`)
  }

  for (const lastmod of lastmods) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) {
      errors.push(`${label}: lastmod is not YYYY-MM-DD (${lastmod})`)
    }
  }

  for (const loc of locs) {
    if (loc.includes("#")) errors.push(`${label}: hash fragment URL not allowed: ${loc}`)
    if (!loc.startsWith(`${SITE_URL}/`) && loc !== `${SITE_URL}/`) {
      errors.push(`${label}: URL does not use canonical host: ${loc}`)
    }
    if (loc.includes("/projects/technical-rescue")) {
      errors.push(`${label}: redirect URL must not be listed: ${loc}`)
    }
  }

  for (const route of prerenderRoutes) {
    const expected = route === "/" ? `${SITE_URL}/` : `${SITE_URL}${route}`
    if (!locs.includes(expected)) {
      errors.push(`${label}: missing required URL: ${expected}`)
    }
  }

  for (const project of listPublicProjectPages()) {
    const expected = `${SITE_URL}/projects/${project.slug}`
    if (!locs.includes(expected)) {
      errors.push(`${label}: missing project URL: ${expected}`)
    }
  }

  for (const example of [
    "/projects/christos-mentis",
    "/projects/notes-app",
    "/projects/project-81-coffeetrade",
  ]) {
    if (!locs.includes(`${SITE_URL}${example}`)) {
      errors.push(`${label}: missing live archive URL ${example}`)
    }
  }

  return locs
}

function validateSitemap() {
  const publicFile = path.join(root, "public", "sitemap.xml")
  const publicLocs = validateSitemapFile(publicFile, "public/sitemap.xml")

  const distFile = path.join(root, "dist", "sitemap.xml")
  if (!fs.existsSync(distFile)) return

  const distLocs = validateSitemapFile(distFile, "dist/sitemap.xml")
  for (const loc of publicLocs) {
    if (!distLocs.includes(loc)) {
      errors.push(
        `dist/sitemap.xml missing ${loc}. Generate the sitemap before vite build so the copied file is current.`
      )
    }
  }
}

function validateRobots() {
  const file = path.join(root, "public", "robots.txt")
  const txt = fs.readFileSync(file, "utf8")
  const expected = `Sitemap: ${SITE_URL}/sitemap.xml`
  if (!txt.includes(expected)) {
    errors.push(`robots.txt: missing or incorrect sitemap line (expected "${expected}")`)
  }
  if (!/^User-agent:\s*\*/m.test(txt)) {
    errors.push("robots.txt: missing User-agent: * directive")
  }
}

function validateRouteMeta() {
  for (const route of prerenderRoutes) {
    const meta = routeMeta[route]
    if (!meta) {
      errors.push(`routeMeta: missing entry for prerender route ${route}`)
      continue
    }
    if (meta.description.length > 160) {
      errors.push(
        `routeMeta: ${route} description too long (${meta.description.length} chars)`
      )
    }
  }
}

function validateIndexHtmlBaseline() {
  const file = path.join(root, "index.html")
  const html = fs.readFileSync(file, "utf8")
  if (!html.includes(OG_IMAGE)) {
    errors.push(`index.html: og:image does not reference OG_IMAGE (${OG_IMAGE})`)
  }
  if (!html.includes('property="og:site_name" content="Theodoros Mentis"')) {
    errors.push("index.html: missing og:site_name")
  }
  if (!html.includes('property="og:image:width" content="1250"')) {
    errors.push("index.html: og:image:width should be 1250")
  }
  if (!html.includes('property="og:image:height" content="675"')) {
    errors.push("index.html: og:image:height should be 675")
  }
}

function validatePrerender() {
  const distDir = path.join(root, "dist")
  if (!fs.existsSync(distDir)) {
    console.log("validate-seo: dist/ not found, skipping prerender checks (run after build)")
    return
  }

  for (const route of prerenderRoutes) {
    const meta = routeMeta[route]
    const file =
      route === "/"
        ? path.join(distDir, "index.html")
        : path.join(distDir, route.replace(/^\//, ""), "index.html")

    if (!fs.existsSync(file)) {
      errors.push(`prerender: expected file missing: ${path.relative(root, file)}`)
      continue
    }

    const html = fs.readFileSync(file, "utf8")
    const canonical = absoluteUrl(meta.canonicalPath)

    if (!html.includes(`<link rel="canonical" href="${canonical}"`)) {
      errors.push(`prerender: ${route} missing canonical ${canonical}`)
    }

    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/)
    const expectedTitle = meta.title.replace(/&/g, "&amp;")
    if (!titleMatch || titleMatch[1].trim() !== expectedTitle) {
      errors.push(
        `prerender: ${route} title mismatch (got "${titleMatch ? titleMatch[1].trim() : "none"}")`
      )
    }

    const jsonLdCount = (html.match(/type="application\/ld\+json"/g) || []).length
    if (jsonLdCount !== 1) {
      errors.push(
        `prerender: ${route} expected 1 JSON-LD script in head, found ${jsonLdCount}`
      )
    }

    if (!html.includes(`<meta name="description"`)) {
      errors.push(`prerender: ${route} missing description meta`)
    }

    if (!html.includes(`property="og:title"`) || !html.includes(`property="og:image"`)) {
      errors.push(`prerender: ${route} missing Open Graph title or image`)
    }

    if (!/<h1[\s>]/.test(html)) {
      errors.push(`prerender: ${route} missing h1 in the initial HTML`)
    }

    if (route === "/") {
      if (!html.includes('property="og:image:width" content="1250"')) {
        errors.push("prerender: home og:image:width should be 1250")
      }
      if (!html.includes('property="og:image:height" content="675"')) {
        errors.push("prerender: home og:image:height should be 675")
      }
      if (!html.includes('property="og:site_name" content="Theodoros Mentis"')) {
        errors.push("prerender: home missing og:site_name")
      }
      if (html.includes('id="static-crawl-fallback"')) {
        errors.push("prerender: home should render content in #root, not the sr-only fallback")
      }
      if (!html.includes("Featured engineering case studies")) {
        errors.push("prerender: home is missing below-fold case study content")
      }
      if (!html.includes("ENGINEERING PROFILE")) {
        errors.push("prerender: home is missing the engineering profile console")
      }
      if (!html.includes('href="/contact?type=engineering-contract"')) {
        errors.push("prerender: home is missing the engineering opportunity CTA")
      }
      if (html.includes('"@type": "FAQPage"')) {
        errors.push("prerender: home should not include FAQPage JSON-LD")
      }
      if (!html.includes('"@type": "WebSite"')) {
        errors.push("prerender: home missing WebSite JSON-LD")
      }
      if (!html.includes('"@type": "Person"')) {
        errors.push("prerender: home missing Person JSON-LD")
      }
      if (!html.includes('"@type": "ProfessionalService"')) {
        errors.push("prerender: home missing ProfessionalService JSON-LD")
      }
    }

    if (route === "/projects" && !html.includes('"@type": "ItemList"')) {
      errors.push("prerender: /projects missing ItemList JSON-LD")
    }

    if (route === "/projects/plinical") {
      if (!html.includes('"@type": "SoftwareApplication"')) {
        errors.push("prerender: Plinical missing SoftwareApplication JSON-LD")
      }
      if (!html.includes("Publicly launched, staff-focused clinic management SaaS")) {
        errors.push("prerender: Plinical missing authored description")
      }
      if (/pre-launch|launch readiness|not a public product/i.test(html)) {
        errors.push("prerender: MTX still describes a pre-launch or non-public product")
      }
      if (!html.includes("customer data stay confidential")) {
        errors.push("prerender: MTX missing the public/authenticated/confidential boundary")
      }
      if (!html.includes(OG_IMAGE)) {
        errors.push("prerender: Plinical should keep generic social-card OG image")
      }
      if (html.includes("/projects/mtx-clinic-app")) {
        errors.push("prerender: Plinical canonical must not point at the old path")
      }
    }

    if (route === "/projects/portfolio-website") {
      if (!html.includes("static HTML prerendering")) {
        errors.push("prerender: portfolio case study missing authored description")
      }
      if (!html.includes('rel="canonical" href="https://www.theodorosmentis.com/projects/portfolio-website"')) {
        errors.push("prerender: portfolio case study canonical mismatch")
      }
    }

    if (route === "/projects/stoney-holiday-lets") {
      if (!html.includes('"@type": "CreativeWork"')) {
        errors.push("prerender: Stoney missing CreativeWork JSON-LD")
      }
      if (!html.includes("WordPress holiday-let website for The Lodge and The Nook")) {
        errors.push("prerender: Stoney missing authored description")
      }
      if (!html.includes("/images/projects/stoneyholidaylets.webp")) {
        errors.push("prerender: Stoney missing project OG image")
      }
      if (!html.includes('property="og:image:width" content="1280"')) {
        errors.push("prerender: Stoney og:image:width should be 1280")
      }
      if (!html.includes('property="og:image:height" content="720"')) {
        errors.push("prerender: Stoney og:image:height should be 720")
      }
    }

    if (route === "/contact" && !html.includes('"@type": "ContactPage"')) {
      errors.push("prerender: /contact missing ContactPage JSON-LD")
    }

    if (route === "/about") {
      for (const item of homeFaq) {
        if (!html.includes(item.question)) {
          errors.push(`prerender: about FAQ schema/HTML missing question: ${item.question}`)
        }
      }
      if (!html.includes('"@type": "FAQPage"')) {
        errors.push("prerender: about missing FAQPage JSON-LD")
      }
    }

    if (route.startsWith("/services") && route !== "/services") {
      if (!html.includes('"@type": "BreadcrumbList"')) {
        errors.push(`prerender: ${route} missing BreadcrumbList JSON-LD`)
      }
    }
  }

  const notFound = path.join(distDir, "404.html")
  if (!fs.existsSync(notFound)) {
    errors.push("prerender: missing dist/404.html")
  } else {
    const html = fs.readFileSync(notFound, "utf8")
    if (!/noindex/i.test(html)) {
      errors.push("prerender: 404.html missing noindex robots")
    }
    if (
      !html.includes("Page not found") &&
      !html.includes("This page is not here")
    ) {
      errors.push("prerender: 404.html missing not-found title/copy")
    }
    if (/rel="canonical"/i.test(html)) {
      errors.push("prerender: 404.html must not include a canonical link")
    }
  }
}

validateRouteMeta()
validateIndexHtmlBaseline()
validateSitemap()
validateRobots()
validatePrerender()
errors.push(...collectStaticContentErrors())

if (errors.length > 0) {
  console.error("❌ SEO validation failed:\n")
  errors.forEach((e) => console.error(` - ${e}`))
  process.exit(1)
}

console.log("✅ SEO validation passed (sitemap, robots, prerender).")
