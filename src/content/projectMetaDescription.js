// Shared archive-project meta descriptions for the client and the build.
// Featured projects that have a routeMeta entry pass routeDescription and win.

const META_DESCRIPTION_MAX = 160

export const JEPEEO_PUBLIC_DESCRIPTION =
  "Remote IT support, web development, and digital consulting site."

export function publicFacingDescription(slug, description) {
  if (slug === "jepeteo") return JEPEEO_PUBLIC_DESCRIPTION
  return String(description ?? "").replace(/\s+/g, " ").trim()
}

/** Trim on a word boundary so meta descriptions are not cut mid-word. */
export function truncateMetaDescription(value, max = META_DESCRIPTION_MAX) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim()
  if (text.length <= max) return text
  const window = text.slice(0, max + 1)
  const boundary = window.lastIndexOf(" ")
  const cut = (boundary > 40 ? window.slice(0, boundary) : text.slice(0, max))
    .trim()
    .replace(/[.,;:]+$/, "")
  return cut
}

export function projectPageMetaDescription({
  slug,
  title,
  description,
  routeDescription,
}) {
  if (routeDescription) return routeDescription
  const text = truncateMetaDescription(
    publicFacingDescription(slug, description)
  )
  if (text) return text
  const name = title || "This project"
  return `${name} is listed in Theodoros Mentis's public project archive.`
}
