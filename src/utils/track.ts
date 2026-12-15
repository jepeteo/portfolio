import { postHogAnalytics } from "./postHogAnalytics"
import { pathOnly } from "./safePath"

const ALLOWED_KEYS = [
  "brand",
  "offer",
  "form_id",
  "cta_location",
  "page_path",
  "destination",
  "error_type",
] as const

export type TrackProps = Partial<Record<(typeof ALLOWED_KEYS)[number], string>>

export function track(event: string, props: TrackProps = {}): void {
  const clean: Record<string, string> = {}
  for (const key of ALLOWED_KEYS) {
    const value = props[key]
    if (!value) continue
    clean[key] =
      key === "page_path" || key === "destination" ? pathOnly(value) : value
  }
  if (!clean.page_path && typeof window !== "undefined") {
    clean.page_path = window.location.pathname
  }
  postHogAnalytics.trackEvent(event, clean)
}
