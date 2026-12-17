import { track as vercelTrack } from "@vercel/analytics"

/** Vercel Pro custom events accept at most two properties. */
export const MAX_EVENT_PROPERTIES = 2

const EVENTS = [
  "cta_click",
  "cross_brand_click",
  "email_click",
  "generate_lead",
  "lead_form_error",
  "lead_form_start",
] as const

const PROPERTY_PRIORITY = [
  "error_type",
  "offer",
  "cta_location",
  "form_id",
  "brand",
  "destination",
  "page_path",
] as const

type PropertyKey = (typeof PROPERTY_PRIORITY)[number]
type AllowedValue = string | number | boolean | null

const BLOCKED_KEYS = new Set([
  "email",
  "message",
  "name",
  "phone",
  "query",
  "search",
  "subject",
  "token",
])

const TOKEN = /^[a-z0-9][a-z0-9_-]{0,63}$/i
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/

function pathOnly(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed || EMAIL.test(trimmed)) return null
  try {
    const url = trimmed.startsWith("/")
      ? new URL(trimmed, "https://www.theodorosmentis.com")
      : new URL(trimmed)
    const path = url.pathname || "/"
    if (!path.startsWith("/") || path.length > 80 || EMAIL.test(path)) return null
    return path
  } catch {
    return null
  }
}

function cleanValue(key: PropertyKey, value: unknown): AllowedValue | undefined {
  if (value === null) return null
  if (typeof value === "boolean") return value
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined
  if (typeof value !== "string") return undefined

  if (key === "destination" || key === "page_path") return pathOnly(value) ?? undefined

  const trimmed = value.trim()
  if (!TOKEN.test(trimmed) || EMAIL.test(trimmed) || /[?#=&]/.test(trimmed)) {
    return undefined
  }
  return trimmed
}

export function sanitizeEventProperties(
  props: Record<string, unknown> | undefined
): Record<string, AllowedValue> {
  const clean: Record<string, AllowedValue> = {}
  if (!props) return clean

  for (const key of PROPERTY_PRIORITY) {
    if (Object.keys(clean).length >= MAX_EVENT_PROPERTIES) break
    if (BLOCKED_KEYS.has(key)) continue
    if (!Object.prototype.hasOwnProperty.call(props, key)) continue
    const value = cleanValue(key, props[key])
    if (value === undefined || value === "") continue
    clean[key] = value
  }

  return clean
}

export function track(event: string, props?: Record<string, unknown>): void {
  try {
    if (!EVENTS.includes(event as (typeof EVENTS)[number])) return
    vercelTrack(event, sanitizeEventProperties(props))
  } catch {
    // Analytics must never affect the page.
  }
}
