export function pathOnly(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return "/"
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      return new URL(trimmed).pathname || "/"
    }
  } catch {
    return "/"
  }
  const path = trimmed.split("?")[0]?.split("#")[0] || "/"
  return path.startsWith("/") ? path : `/${path}`
}
