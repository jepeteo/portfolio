/** Homepage section ids below the hero, in render order. */
export const homeBelowFoldOrder = [
  "proof",
  "featured-case-studies",
  "engineering-direction",
  "service-paths",
  "experience-preview",
  "process",
  "certificates-preview",
  "contact-cta",
] as const

export type HomeBelowFoldId = (typeof homeBelowFoldOrder)[number]
