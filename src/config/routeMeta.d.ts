// Type declarations for routeMeta.js (plain ESM data shared with the prerender script).

export const SITE_URL: "https://www.theodorosmentis.com"
export const SITE_EMAIL: "contact@theodorosmentis.com"
export const OG_IMAGE: string
export const OG_IMAGE_WIDTH: string
export const OG_IMAGE_HEIGHT: string
export const SITE_NAME: string
export const TWITTER_CREATOR: string
export const TWITTER_SITE: string
export const INDEXABLE_ROBOTS: "index, follow"

export interface RouteMeta {
  title: string
  description: string
  canonicalPath: string
  ogType: "website" | "article" | "profile"
  ogImage?: string
  ogImageWidth?: string
  ogImageHeight?: string
  jsonLd: Record<string, unknown>[]
}

export const routeMeta: Record<string, RouteMeta>
export const prerenderRoutes: string[]
export function absoluteUrl(canonicalPath: string): string
export function buildRouteJsonLd(route: string): Record<string, unknown>
export function buildProjectPageJsonLd(input: {
  name: string
  description: string
  path: string
}): Record<string, unknown>
