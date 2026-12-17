// Fails the build when a sitemap route ships a thin HTML shell again.
// Counts visible words in <body> the same way a non-JS fetcher would:
// drop scripts and styles, then read the remaining text.

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { prerenderRoutes } from "../src/config/routeMeta.js"
import { listPublicProjectPages } from "./listPublicProjectPages.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const defaultDist = path.resolve(__dirname, "..", "dist")

export function visibleWords(html) {
  const body = html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? html
  const text = body
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:#x?[0-9a-f]+|[a-z]+);/gi, " ")
  return text.split(/\s+/).filter(Boolean)
}

export function internalLinkCount(html) {
  return [...html.matchAll(/<a\b[^>]*\shref="\/[^"]*"/gi)].length
}

const keyRoutes = [
  {
    route: "/",
    minWords: 400,
    phrases: [
      "reliable software systems",
      "Featured engineering case studies",
      "Discuss an engineering opportunity",
    ],
  },
  {
    route: "/about",
    minWords: 350,
    phrases: ["What technologies does Theodoros Mentis specialize in?"],
  },
  {
    route: "/services",
    minWords: 300,
    phrases: ["Rescue, improve, or build."],
  },
  {
    route: "/services/emergency-website-help",
    minWords: 180,
    phrases: ["Website broken or losing enquiries?"],
  },
  {
    route: "/services/technical-seo-audit",
    minWords: 180,
    phrases: ["Technical SEO audit for sites that need to rank and stay indexed."],
  },
  {
    route: "/services/woocommerce-checkout-fix",
    minWords: 150,
    phrases: ["WooCommerce checkout broken?"],
  },
  {
    route: "/services/email-dns-outlook-fix",
    minWords: 150,
    phrases: ["Business email, DNS, and Outlook not working reliably?"],
  },
  {
    route: "/engineering",
    minWords: 120,
    phrases: ["Applications, SaaS products, and technical experiments."],
  },
  {
    route: "/projects",
    minWords: 200,
    phrases: ["Client delivery, WordPress, and product work in one archive."],
  },
  {
    route: "/experience",
    minWords: 200,
    phrases: ["Employment and freelance, in parallel."],
  },
  {
    route: "/certifications",
    minWords: 200,
    phrases: ["Verified learning, kept in one growing archive."],
  },
  {
    route: "/contact",
    minWords: 120,
    phrases: ["Discuss a contract, or tell me what broke."],
  },
  {
    route: "/privacy",
    minWords: 150,
    phrases: ["What this site stores when you write in"],
  },
  {
    route: "/impressum",
    minWords: 80,
    phrases: ["Company number 15856187"],
  },
]

function htmlPath(distDir, route) {
  if (route === "/") return path.join(distDir, "index.html")
  return path.join(distDir, route.replace(/^\//, ""), "index.html")
}

export function collectStaticContentErrors(distDir = defaultDist) {
  const errors = []
  if (!fs.existsSync(distDir)) return errors

  const checked = new Set()

  for (const check of keyRoutes) {
    const file = htmlPath(distDir, check.route)
    checked.add(check.route)
    if (!fs.existsSync(file)) {
      errors.push(`static content: missing ${check.route}`)
      continue
    }
    const html = fs.readFileSync(file, "utf8")
    const words = visibleWords(html)
    if (words.length < check.minWords) {
      errors.push(
        `static content: ${check.route} has ${words.length} visible words, expected at least ${check.minWords}`
      )
    }
    if (internalLinkCount(html) < 8) {
      errors.push(
        `static content: ${check.route} has ${internalLinkCount(html)} internal links, expected at least 8`
      )
    }
    if (!/<h1[\s>]/.test(html)) {
      errors.push(`static content: ${check.route} is missing an h1`)
    }
    if (html.includes('id="static-crawl-fallback"')) {
      errors.push(
        `static content: ${check.route} still ships the old sr-only crawl fallback`
      )
    }
    for (const phrase of check.phrases) {
      if (!html.includes(phrase)) {
        errors.push(`static content: ${check.route} is missing "${phrase}"`)
      }
    }
  }

  for (const route of prerenderRoutes) {
    if (checked.has(route)) continue
    const file = htmlPath(distDir, route)
    if (!fs.existsSync(file)) continue
    const html = fs.readFileSync(file, "utf8")
    const words = visibleWords(html)
    if (words.length < 80) {
      errors.push(
        `static content: ${route} has ${words.length} visible words, expected at least 80`
      )
    }
    if (internalLinkCount(html) < 8) {
      errors.push(`static content: ${route} is missing internal links`)
    }
  }

  for (const project of listPublicProjectPages()) {
    const route = `/projects/${project.slug}`
    const file = htmlPath(distDir, route)
    if (!fs.existsSync(file)) {
      errors.push(`static content: missing project page ${route}`)
      continue
    }
    const html = fs.readFileSync(file, "utf8")
    const words = visibleWords(html)
    if (words.length < 40) {
      errors.push(
        `static content: ${route} has ${words.length} visible words, expected at least 40`
      )
    }
    if (!html.includes(project.title)) {
      errors.push(
        `static content: ${route} does not include the project title "${project.title}"`
      )
    }
    if (internalLinkCount(html) < 8) {
      errors.push(`static content: ${route} is missing internal links`)
    }
    const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)
    const h1Text = h1
      ? h1[1]
          .replace(/<[^>]+>/g, " ")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/\s+/g, " ")
          .trim()
      : ""
    if (!h1Text.includes(project.title)) {
      errors.push(
        `static content: ${route} h1 is "${h1Text}", expected to include "${project.title}"`
      )
    }
  }

  return errors
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])

if (isDirectRun) {
  const errors = collectStaticContentErrors()
  if (errors.length > 0) {
    console.error("❌ Static HTML content check failed:\n")
    errors.forEach((error) => console.error(` - ${error}`))
    process.exit(1)
  }
  console.log("✅ Static HTML content check passed.")
}
