export const JEPEEO_PUBLIC_DESCRIPTION: string
export function publicFacingDescription(
  slug: string | undefined,
  description: string | undefined
): string
export function truncateMetaDescription(value: string, max?: number): string
export function projectPageMetaDescription(input: {
  slug?: string
  title?: string
  description?: string
  routeDescription?: string
}): string
