import { useEffect } from "react"
import { site } from "../config/site"
import {
  routeMeta,
  OG_IMAGE,
  OG_IMAGE_WIDTH,
  OG_IMAGE_HEIGHT,
  TWITTER_SITE,
  INDEXABLE_ROBOTS,
  buildRouteJsonLd,
} from "../config/routeMeta.js"

export interface EnhancedSEOConfig {
  title?: string
  description?: string
  keywords?: string[]
  canonical?: string
  omitCanonical?: boolean

  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  ogImageWidth?: string
  ogImageHeight?: string
  ogUrl?: string
  ogType?: "website" | "article" | "profile"
  ogSiteName?: string

  twitterCard?: "summary" | "summary_large_image" | "app" | "player"
  twitterSite?: string
  twitterCreator?: string
  twitterTitle?: string
  twitterDescription?: string
  twitterImage?: string

  articleAuthor?: string
  articlePublishedTime?: string
  articleModifiedTime?: string
  articleSection?: string
  articleTags?: string[]

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  structuredData?: Record<string, any>

  robots?: string
  language?: string
  alternateUrls?: { lang: string; href: string }[]

  preloadResources?: { href: string; as: string; type?: string }[]
  prefetchUrls?: string[]
}

class SEOManager {
  private static instance: SEOManager
  private metaTags: Map<string, HTMLMetaElement> = new Map()
  private linkTags: Map<string, HTMLLinkElement> = new Map()

  static getInstance(): SEOManager {
    if (!SEOManager.instance) {
      SEOManager.instance = new SEOManager()
    }
    return SEOManager.instance
  }

  applySEO(config: EnhancedSEOConfig): () => void {
    if (config.title) {
      document.title = config.title
    }

    this.setMetaTag("description", config.description)
    this.setMetaTag("keywords", config.keywords?.join(", "))
    this.setMetaTag("robots", config.robots || INDEXABLE_ROBOTS)
    this.setMetaTag("language", config.language || "en")

    this.setMetaTag("og:title", config.ogTitle || config.title, true)
    this.setMetaTag(
      "og:description",
      config.ogDescription || config.description,
      true
    )
    this.setMetaTag("og:image", config.ogImage, true)
    this.setMetaTag("og:image:width", config.ogImageWidth, true)
    this.setMetaTag("og:image:height", config.ogImageHeight, true)
    this.setMetaTag("og:url", config.ogUrl || window.location.href, true)
    this.setMetaTag("og:type", config.ogType || "website", true)
    this.setMetaTag("og:site_name", config.ogSiteName, true)

    this.setMetaTag("twitter:card", config.twitterCard || "summary_large_image")
    this.setMetaTag("twitter:site", config.twitterSite)
    this.setMetaTag("twitter:creator", config.twitterCreator)
    this.setMetaTag("twitter:title", config.twitterTitle || config.title)
    this.setMetaTag(
      "twitter:description",
      config.twitterDescription || config.description
    )
    this.setMetaTag("twitter:image", config.twitterImage || config.ogImage)

    if (config.articleAuthor) {
      this.setMetaTag("article:author", config.articleAuthor, true)
      this.setMetaTag(
        "article:published_time",
        config.articlePublishedTime,
        true
      )
      this.setMetaTag("article:modified_time", config.articleModifiedTime, true)
      this.setMetaTag("article:section", config.articleSection, true)

      config.articleTags?.forEach((tag, index) => {
        this.setMetaTag(`article:tag${index}`, tag, true)
      })
    }

    if (config.omitCanonical) {
      this.removeCanonical()
    } else if (config.canonical) {
      this.setCanonical(config.canonical)
    }

    config.alternateUrls?.forEach(({ lang, href }) => {
      this.setLinkTag(`alternate-${lang}`, href, "alternate", {
        hreflang: lang,
      })
    })

    config.preloadResources?.forEach(({ href, as, type }) => {
      const attributes: Record<string, string> = { as }
      if (type) attributes.type = type
      this.setLinkTag(`preload-${href}`, href, "preload", attributes)
    })

    config.prefetchUrls?.forEach((url) => {
      this.setLinkTag(`prefetch-${url}`, url, "prefetch")
    })

    if (config.structuredData) {
      this.setStructuredData(config.structuredData)
    }

    return () => {
      this.cleanup()
    }
  }

  private setMetaTag(name: string, content?: string, isProperty = false): void {
    if (!content) return

    const attribute = isProperty ? "property" : "name"
    const selector = `meta[${attribute}="${name}"]`

    let meta = document.querySelector(selector) as HTMLMetaElement

    if (!meta) {
      meta = document.createElement("meta")
      meta.setAttribute(attribute, name)
      document.head.appendChild(meta)
    }

    meta.setAttribute("content", content)
    this.metaTags.set(name, meta)
  }

  // There must only ever be ONE canonical link. Update the existing one in
  // place (whether it came from the static HTML or a previous route) instead of
  // appending a second, conflicting canonical on client-side navigation.
  private setCanonical(href: string): void {
    let link = document.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement | null
    if (!link) {
      link = document.createElement("link")
      link.rel = "canonical"
      document.head.appendChild(link)
    }
    link.href = href
    this.linkTags.set("canonical", link)
  }

  private removeCanonical(): void {
    document
      .querySelectorAll('link[rel="canonical"]')
      .forEach((node) => node.remove())
    this.linkTags.delete("canonical")
  }

  private setLinkTag(
    key: string,
    href: string,
    rel: string,
    attributes: Record<string, string> = {}
  ): void {
    const existingLink = document.querySelector(
      `link[rel="${rel}"][href="${href}"]`
    ) as HTMLLinkElement

    if (existingLink) {
      this.linkTags.set(key, existingLink)
      return
    }

    const link = document.createElement("link")
    link.rel = rel
    link.href = href

    Object.entries(attributes).forEach(([attr, value]) => {
      link.setAttribute(attr, value)
    })

    document.head.appendChild(link)
    this.linkTags.set(key, link)
  }

  private setStructuredData(data: Record<string, unknown>): void {
    const existing = Array.from(
      document.querySelectorAll('script[type="application/ld+json"]')
    ) as HTMLScriptElement[]

    existing.slice(1).forEach((node) => node.remove())

    const script = existing[0] ?? document.createElement("script")
    script.type = "application/ld+json"
    script.textContent = JSON.stringify(data)
    if (!script.parentNode) {
      document.head.appendChild(script)
    }
  }

  private cleanup(): void {
    const homeTitle = routeMeta["/"].title
    if (document.title !== homeTitle) {
      document.title = homeTitle
    }
  }

  generatePersonSchema(config: {
    name: string
    jobTitle: string
    email: string
    url: string
    image: string
    skills: string[]
    location: string
    description: string
  }) {
    return {
      "@context": "https://schema.org",
      "@type": "Person",
      name: config.name,
      jobTitle: config.jobTitle,
      email: config.email,
      url: config.url,
      image: config.image,
      knowsAbout: config.skills,
      address: {
        "@type": "Place",
        addressLocality: config.location,
      },
      description: config.description,
      sameAs: [],
    }
  }

  generateWebsiteSchema(config: {
    name: string
    url: string
    description: string
    author: string
  }) {
    return {
      "@context": "https://schema.org",
      "@type": "Website",
      name: config.name,
      url: config.url,
      description: config.description,
      author: {
        "@type": "Person",
        name: config.author,
      },
      inLanguage: "en-US",
    }
  }

  generatePortfolioSchema(
    projects: Array<{
      name: string
      description: string
      url?: string
      technologies: string[]
      dateCreated?: string
      type?: string
      featured?: boolean
      imageUrl?: string
    }>
  ) {
    const currentYear = new Date().getFullYear()

    return {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      "@id": "https://www.theodorosmentis.com/#portfolio",
      name: `${site.name} Portfolio`,
      description:
        "Professional portfolio showcasing web development projects, applications, and technical expertise",
      creator: {
        "@type": "Person",
        "@id": "https://www.theodorosmentis.com/#person",
        name: site.name,
        jobTitle: site.title,
        sameAs: [site.social.github, site.social.linkedin],
      },
      dateCreated: "2010",
      dateModified: currentYear.toString(),
      inLanguage: "en-US",
      genre: ["Web Development", "Software Development", "Portfolio"],
      hasPart: projects.map((project, index) => ({
        "@type":
          project.type === "E-Shop" || project.type === "E-commerce"
            ? "WebApplication"
            : "SoftwareApplication",
        "@id": `https://www.theodorosmentis.com/#project-${index}`,
        name: project.name,
        description: project.description,
        ...(project.url ? { url: project.url } : {}),
        applicationCategory: this.mapProjectTypeToCategory(project.type),
        programmingLanguage: project.technologies,
        dateCreated: project.dateCreated || currentYear.toString(),
        ...(project.imageUrl && { image: project.imageUrl }),
        ...(project.featured && {
          additionalProperty: {
            "@type": "PropertyValue",
            name: "featured",
            value: "true",
          },
        }),
        creator: {
          "@type": "Person",
          "@id": "https://www.theodorosmentis.com/#person",
          name: "Theodoros Mentis",
        },
      })),
      additionalProperty: [
        {
          "@type": "PropertyValue",
          name: "totalProjects",
          value: projects.length.toString(),
        },
        {
          "@type": "PropertyValue",
          name: "featuredProjects",
          value: projects.filter((p) => p.featured).length.toString(),
        },
      ],
    }
  }

  private mapProjectTypeToCategory(type?: string): string {
    const categoryMap: Record<string, string> = {
      "E-Shop": "E-commerce Application",
      "E-commerce": "E-commerce Application",
      "Dynamic Site": "Web Application",
      Portfolio: "Portfolio Website",
      Business: "Business Application",
      Blog: "Content Management System",
    }
    return categoryMap[type || ""] || "Web Application"
  }

  generateReactProjectSchema(
    projects: Array<{
      id: string
      title: string
      description: string
      technologies: string[]
      githubUrl?: string
      liveUrl?: string
      date?: string
      status?: string
      featured?: boolean
      performance?: string
      image?: string
    }>
  ) {
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": "https://www.theodorosmentis.com/#react-projects",
      name: "React Projects by Theodoros Mentis",
      description:
        "Collection of React applications and components showcasing modern web development skills",
      numberOfItems: projects.length,
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "SoftwareApplication",
          "@id": `https://www.theodorosmentis.com/#react-project-${project.id}`,
          name: project.title,
          description: project.description,
          applicationCategory: "Web Application",
          programmingLanguage: project.technologies,
          ...(project.liveUrl ? { url: project.liveUrl } : {}),
          ...(project.githubUrl && {
            codeRepository: project.githubUrl,
            sameAs: [project.githubUrl],
          }),
          dateCreated: project.date || new Date().getFullYear().toString(),
          ...(project.image && { image: project.image }),
          ...(project.performance && {
            additionalProperty: {
              "@type": "PropertyValue",
              name: "performanceScore",
              value: project.performance,
            },
          }),
          applicationSubCategory:
            project.status === "completed"
              ? "Production Application"
              : "Development Project",
          creator: {
            "@type": "Person",
            "@id": "https://www.theodorosmentis.com/#person",
            name: "Theodoros Mentis",
          },
          ...(project.featured && {
            isPartOf: {
              "@type": "CreativeWork",
              "@id": "https://www.theodorosmentis.com/#featured-projects",
              name: "Featured Projects",
            },
          }),
        },
      })),
    }
  }

  optimizeCorewWebVitals() {
    // Fonts are self-hosted via fontsource (no preloading needed) and the only
    // third-party origin (PostHog) is already hinted in index.html. Nothing to
    // add here at runtime; kept as a stable no-op hook for callers.
  }
}

export function useEnhancedSEO(config: EnhancedSEOConfig) {
  useEffect(() => {
    const seoManager = SEOManager.getInstance()
    const cleanup = seoManager.applySEO(config)

    return cleanup
  }, [
    config.title,
    config.description,
    config.ogImage,
    config.canonical,
    JSON.stringify(config.keywords),
    JSON.stringify(config.structuredData),
  ])
}

export class SEOUtils {
  static generateTitle(
    pageName: string,
    siteName = "Theodoros Mentis"
  ): string {
    return `${pageName} | ${siteName} - ${site.title}`
  }

  static generateDescription(content: string, maxLength = 160): string {
    if (content.length <= maxLength) return content

    const trimmed = content.substring(0, maxLength - 3)
    const lastSpace = trimmed.lastIndexOf(" ")

    return trimmed.substring(0, lastSpace) + "..."
  }

  static extractKeywords(text: string, maxKeywords = 10): string[] {
    const commonWords = [
      "the",
      "a",
      "an",
      "and",
      "or",
      "but",
      "in",
      "on",
      "at",
      "to",
      "for",
      "of",
      "with",
      "by",
    ]

    const wordCounts = text
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2 && !commonWords.includes(word))
      .reduce((acc: Record<string, number>, word) => {
        acc[word] = (acc[word] || 0) + 1
        return acc
      }, {})

    return Object.entries(wordCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, maxKeywords)
      .map(([word]) => word)
  }

  static async validateOGImage(imageUrl: string): Promise<boolean> {
    const img = new Image()
    img.src = imageUrl

    return new Promise<boolean>((resolve) => {
      img.onload = () => {
        const isValidSize = img.width >= 1200 && img.height >= 630
        const hasCorrectRatio = Math.abs(img.width / img.height - 1.91) < 0.1
        resolve(isValidSize && hasCorrectRatio)
      }
      img.onerror = () => resolve(false)
    })
  }
}

export const seoManager = SEOManager.getInstance()

export const defaultSEOConfig: EnhancedSEOConfig = {
  title: routeMeta["/"].title,
  description: routeMeta["/"].description,
  keywords: [...site.keywords],
  canonical: `${site.url}/`,
  ogTitle: routeMeta["/"].title,
  ogDescription: routeMeta["/"].description,
  ogUrl: `${site.url}/`,
  ogImage: OG_IMAGE,
  ogImageWidth: OG_IMAGE_WIDTH,
  ogImageHeight: OG_IMAGE_HEIGHT,
  ogType: "website",
  ogSiteName: site.name,
  twitterCard: "summary_large_image",
  twitterSite: TWITTER_SITE,
  twitterCreator: site.twitterCreator,
  robots: INDEXABLE_ROBOTS,
  language: site.locale,
  structuredData: buildRouteJsonLd("/"),
}
