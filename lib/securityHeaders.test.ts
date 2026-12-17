import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

type HeaderMap = Record<string, string>
type Route = { src?: string; headers?: HeaderMap }
type HeaderRule = {
  source?: string
  has?: unknown
  headers?: Array<{ key: string; value: string }>
}

const config = JSON.parse(
  readFileSync(path.resolve("vercel.json"), "utf8")
) as { routes: Route[]; headers: HeaderRule[] }

function directive(policy: string, name: string): string {
  return (
    policy
      .split(";")
      .map((part) => part.trim())
      .find((part) => part === name || part.startsWith(`${name} `)) ?? ""
  )
}

function headerValue(rule: HeaderRule | undefined, key: string): string {
  return rule?.headers?.find((header) => header.key === key)?.value ?? ""
}

describe("security headers", () => {
  const catchAllRoute = config.routes.find(
    (route) => route.src === "/(.*)" && route.headers?.["Content-Security-Policy"]
  )
  const catchAllHeader = config.headers.find(
    (rule) => rule.source === "/(.*)" && !rule.has
  )
  const routePolicy = catchAllRoute?.headers?.["Content-Security-Policy"] ?? ""
  const headerPolicy = headerValue(catchAllHeader, "Content-Security-Policy")

  it("enforces one CSP on both the route and header copies", () => {
    expect(routePolicy).toBeTruthy()
    expect(headerPolicy).toBe(routePolicy)
    expect(JSON.stringify(config)).not.toContain("Content-Security-Policy-Report-Only")
    expect(JSON.stringify(config)).not.toContain("X-XSS-Protection")
  })

  it("allows the scripts and connections the site uses, and nothing broader", () => {
    const scriptSrc = directive(routePolicy, "script-src")
    const connectSrc = directive(routePolicy, "connect-src")
    const styleSrc = directive(routePolicy, "style-src")
    const fontSrc = directive(routePolicy, "font-src")
    const imgSrc = directive(routePolicy, "img-src")
    const frameSrc = directive(routePolicy, "frame-src")

    expect(scriptSrc).toContain("'self'")
    expect(scriptSrc).toContain("https://challenges.cloudflare.com")
    expect(scriptSrc).toContain("https://va.vercel-scripts.com")
    expect(scriptSrc).not.toContain("vitals.vercel-insights.com")
    expect(scriptSrc).not.toMatch(/unsafe-inline|unsafe-eval/)
    expect(directive(routePolicy, "script-src-attr")).toBe("script-src-attr 'none'")

    expect(connectSrc).toContain("'self'")
    expect(connectSrc).toContain("https://challenges.cloudflare.com")
    expect(connectSrc).toContain("https://va.vercel-scripts.com")
    expect(connectSrc).toContain("https://vitals.vercel-insights.com")
    expect(frameSrc).toContain("https://challenges.cloudflare.com")

    expect(styleSrc).toContain("'self'")
    expect(styleSrc).toContain("'unsafe-inline'")
    expect(fontSrc).toContain("'self'")
    expect(imgSrc).not.toMatch(/(^|\s)https:(\s|$)/)

    expect(routePolicy).not.toMatch(/posthog|fonts\.googleapis|fonts\.gstatic/i)
    expect(headerValue(catchAllHeader, "Permissions-Policy")).toContain("vibrate=()")
  })

  it("keeps hashed assets immutable and revalidates unversioned images", () => {
    const imageRoute = config.routes.find((route) => route.src === "/images/(.*)")
    const assetRoute = config.routes.find((route) => route.src === "/assets/(.*)")
    const imageHeader = config.headers.find((rule) => rule.source === "/images/(.*)")
    const assetHeader = config.headers.find((rule) => rule.source === "/assets/(.*)")

    expect(imageRoute?.headers?.["Cache-Control"]).toBe(
      "public, max-age=86400, stale-while-revalidate=604800"
    )
    expect(headerValue(imageHeader, "Cache-Control")).toBe(
      imageRoute?.headers?.["Cache-Control"]
    )
    expect(imageRoute?.headers?.["Cache-Control"]).not.toMatch(/immutable/)
    expect(assetRoute?.headers?.["Cache-Control"]).toMatch(/immutable/)
    expect(headerValue(assetHeader, "Cache-Control")).toBe(
      assetRoute?.headers?.["Cache-Control"]
    )
  })
})
