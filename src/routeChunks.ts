import type { ComponentType } from "react"
import { preloadComponent } from "./utils/preloadedLazy"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loader = () => Promise<{ default: ComponentType<any> }>

export const routeLoaders: Record<string, Loader> = {
  toast: () =>
    import("./components/ui/Toast").then((mod) => ({
      default: mod.ToastProvider,
    })),
  header: () => import("./components/layout/Header"),
  services: () => import("./pages/ServicesPage"),
  emergency: () => import("./pages/EmergencyHelpPage"),
  service: () => import("./pages/ServiceLandingPage"),
  projects: () => import("./pages/ProjectsPage"),
  project: () => import("./pages/ProjectDetailPage"),
  engineering: () => import("./pages/EngineeringPage"),
  experience: () => import("./pages/ExperiencePage"),
  certifications: () => import("./pages/CertificationsPage"),
  about: () => import("./pages/AboutPage"),
  contact: () => import("./pages/ContactPage"),
  privacy: () => import("./pages/PrivacyPage"),
  impressum: () => import("./pages/ImpressumPage"),
  notFound: () => import("./pages/NotFoundPage"),
}

export type RouteChunkKey = keyof typeof routeLoaders

function normalizePath(pathname: string) {
  const path = pathname.split("?")[0].split("#")[0].replace(/\/+$/, "")
  return path || "/"
}

/** Chunks the current URL renders on first paint, besides the eager home page. */
export function initialChunkKeys(pathname: string): RouteChunkKey[] {
  const path = normalizePath(pathname)
  const keys: RouteChunkKey[] = ["toast", "header"]

  if (path === "/") return keys
  if (path === "/services") keys.push("services")
  else if (path === "/services/emergency-website-help") keys.push("emergency")
  else if (path.startsWith("/services/")) keys.push("service")
  else if (path === "/projects") keys.push("projects")
  else if (path === "/projects/technical-rescue") {
    // Client redirect only. No page chunk.
  } else if (path.startsWith("/projects/")) keys.push("project")
  else if (path === "/engineering") keys.push("engineering")
  else if (path === "/experience") keys.push("experience")
  else if (path === "/certifications") keys.push("certifications")
  else if (path === "/about") keys.push("about")
  else if (path === "/contact") keys.push("contact")
  else if (path === "/privacy") keys.push("privacy")
  else if (path === "/impressum") keys.push("impressum")
  else keys.push("notFound")

  return keys
}

export function preloadInitialRoute(pathname: string) {
  const keys = initialChunkKeys(pathname)
  return Promise.all(
    keys.map((key) => preloadComponent(key, routeLoaders[key]))
  ).then(() => undefined)
}
