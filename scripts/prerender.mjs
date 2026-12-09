// Static prerender for known routes, archive project pages, and the 404 page.
//
// Vite's client build emits the SPA shell. A second SSR build renders the
// same React tree for each URL, and this script writes that markup into
// <div id="root"> along with the route's head metadata. The browser hydrates
// it, so crawlers and users start from the same content.

import fs from "node:fs"
import path from "node:path"
import { pathToFileURL, fileURLToPath } from "node:url"
import {
  routeMeta,
  prerenderRoutes,
  absoluteUrl,
  OG_IMAGE,
  OG_IMAGE_WIDTH,
  OG_IMAGE_HEIGHT,
  TWITTER_SITE,
  SITE_URL,
  SITE_NAME,
  INDEXABLE_ROBOTS,
  buildRouteJsonLd,
  buildProjectPageJsonLd,
} from "../src/config/routeMeta.js"
import { projectPageMetaDescription } from "../src/content/projectMetaDescription.js"
import { listPublicProjectPages } from "./listPublicProjectPages.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, "..", "dist")
const templatePath = path.join(distDir, "index.html")
const serverEntry = path.join(distDir, "server", "entry-server.js")

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

function escapeText(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

function replaceTitle(html, title) {
  return html.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeText(title)}</title>`
  )
}

function replaceMetaName(html, name, content) {
  const re = new RegExp(`<meta\\s+name="${name}"[\\s\\S]*?/>`)
  const tag = `<meta name="${name}" content="${escapeAttr(content)}" />`
  return re.test(html) ? html.replace(re, tag) : html
}

function replaceMetaProperty(html, property, content) {
  const re = new RegExp(`<meta\\s+property="${property}"[\\s\\S]*?/>`)
  const tag = `<meta property="${property}" content="${escapeAttr(content)}" />`
  return re.test(html) ? html.replace(re, tag) : html
}

function replaceOgImageSize(html, property, content) {
  const re = new RegExp(`\\n\\s*<meta\\s+property="${property}"[\\s\\S]*?/>`)
  if (!content) return html.replace(re, "")
  const tag = `<meta property="${property}" content="${escapeAttr(content)}" />`
  return re.test(html) ? html.replace(re, `\n    ${tag}`) : html
}

function replaceCanonical(html, href) {
  const re = /<link\s+rel="canonical"[\s\S]*?\/>/
  const tag = `<link rel="canonical" href="${escapeAttr(href)}" />`
  return re.test(html) ? html.replace(re, tag) : html
}

function injectJsonLd(html, graph) {
  const script = `    <script type="application/ld+json">\n${JSON.stringify(graph, null, 2)}\n    </script>`
  const existing = /<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/
  if (existing.test(html)) {
    return html.replace(existing, `${script}\n`)
  }
  return html.replace(/<\/head>/, `${script}\n  </head>`)
}

function injectAppHtml(html, appHtml) {
  const next = html.replace(
    /<div id="root">\s*<\/div>/,
    `<div id="root">${appHtml}</div>`
  )
  if (next === html) {
    throw new Error(
      'prerender: dist/index.html is missing an empty <div id="root"></div>'
    )
  }
  return next
}

function applyPageMeta(html, {
  title,
  description,
  canonical,
  ogType = "website",
  ogImage = OG_IMAGE,
  ogImageWidth,
  ogImageHeight,
  robots = INDEXABLE_ROBOTS,
  appHtml,
  jsonLd,
}) {
  let next = html
  next = replaceTitle(next, title)
  next = replaceMetaName(next, "description", description)
  next = replaceMetaName(next, "robots", robots)
  next = replaceCanonical(next, canonical)
  next = replaceMetaProperty(next, "og:title", title)
  next = replaceMetaProperty(next, "og:description", description)
  next = replaceMetaProperty(next, "og:url", canonical)
  next = replaceMetaProperty(next, "og:type", ogType)
  next = replaceMetaProperty(next, "og:image", ogImage)
  const width =
    ogImageWidth || (ogImage === OG_IMAGE ? OG_IMAGE_WIDTH : "")
  const height =
    ogImageHeight || (ogImage === OG_IMAGE ? OG_IMAGE_HEIGHT : "")
  next = replaceOgImageSize(next, "og:image:width", width)
  next = replaceOgImageSize(next, "og:image:height", height)
  next = replaceMetaName(next, "twitter:title", title)
  next = replaceMetaName(next, "twitter:description", description)
  next = replaceMetaName(next, "twitter:image", ogImage)
  next = replaceMetaName(next, "twitter:site", TWITTER_SITE)
  if (jsonLd) next = injectJsonLd(next, jsonLd)
  next = injectAppHtml(next, appHtml)
  return next
}

async function buildRouteHtml(template, route, render) {
  const meta = routeMeta[route]
  const canonical = absoluteUrl(meta.canonicalPath)
  const appHtml = await render(route)
  return applyPageMeta(template, {
    title: meta.title,
    description: meta.description,
    canonical,
    ogType: meta.ogType,
    ogImage: meta.ogImage || OG_IMAGE,
    ogImageWidth: meta.ogImageWidth,
    ogImageHeight: meta.ogImageHeight,
    robots: INDEXABLE_ROBOTS,
    appHtml,
    jsonLd: buildRouteJsonLd(route),
  })
}

async function buildArchiveProjectHtml(template, project, render) {
  const pathName = `/projects/${project.slug}`
  if (routeMeta[pathName]) {
    return buildRouteHtml(template, pathName, render)
  }

  const title = `${project.title} | ${SITE_NAME}`
  const description = projectPageMetaDescription({
    slug: project.slug,
    title: project.title,
    description: project.description,
  })
  const canonical = `${SITE_URL}${pathName}`
  const appHtml = await render(pathName)

  return applyPageMeta(template, {
    title,
    description,
    canonical,
    ogType: "article",
    appHtml,
    jsonLd: buildProjectPageJsonLd({
      name: project.title,
      description,
      path: pathName,
    }),
  })
}

async function buildNotFoundHtml(template, render) {
  const title = `Page not found | ${SITE_NAME}`
  const description = "The page you requested is not in this portfolio."
  const canonical = `${SITE_URL}/404`
  const appHtml = await render("/404")

  return applyPageMeta(template, {
    title,
    description,
    canonical,
    ogType: "website",
    robots: "noindex,follow",
    appHtml,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      description,
      url: canonical,
    },
  })
}

function writeHtml(relativePath, html) {
  const outFile = path.join(distDir, relativePath)
  fs.mkdirSync(path.dirname(outFile), { recursive: true })
  fs.writeFileSync(outFile, html, "utf8")
  return path.relative(distDir, outFile)
}

async function main() {
  if (!fs.existsSync(templatePath)) {
    console.error(
      `prerender: dist/index.html not found at ${templatePath}. Run \`vite build\` first.`
    )
    process.exit(1)
  }
  if (!fs.existsSync(serverEntry)) {
    console.error(
      `prerender: SSR bundle not found at ${serverEntry}. Run \`vite build --ssr src/entry-server.tsx --outDir dist/server\` first.`
    )
    process.exit(1)
  }

  const originalError = console.error
  console.error = (...args) => {
    const text = args.map((arg) => String(arg?.message || arg)).join(" ")
    if (text.includes("useLayoutEffect does nothing on the server")) return
    originalError(...args)
  }
  const { render } = await import(pathToFileURL(serverEntry).href)
  const template = fs.readFileSync(templatePath, "utf8")
  const written = []

  for (const route of prerenderRoutes) {
    const meta = routeMeta[route]
    if (!meta) {
      console.error(`prerender: no routeMeta entry for "${route}"`)
      process.exit(1)
    }

    const html = await buildRouteHtml(template, route, render)

    if (route === "/") {
      fs.writeFileSync(templatePath, html, "utf8")
      written.push("index.html")
      continue
    }

    written.push(
      writeHtml(path.join(route.replace(/^\//, ""), "index.html"), html)
    )
  }

  const projects = listPublicProjectPages()
  for (const project of projects) {
    const routePath = `/projects/${project.slug}`
    if (routeMeta[routePath]) continue
    const html = await buildArchiveProjectHtml(template, project, render)
    written.push(
      writeHtml(path.join("projects", project.slug, "index.html"), html)
    )
  }

  written.push(writeHtml("404.html", await buildNotFoundHtml(template, render)))

  fs.rmSync(path.join(distDir, "server"), { recursive: true, force: true })

  console.log(`✅ Prerendered ${written.length} HTML files with page content`)
  console.log(`✅ Archive project pages considered: ${projects.length}`)
  console.log("✅ Wrote dist/404.html (noindex,follow)")
}

main().catch((error) => {
  console.error("prerender failed:", error)
  process.exit(1)
})
