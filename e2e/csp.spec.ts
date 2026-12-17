import { readFileSync } from "node:fs"
import path from "node:path"
import { expect, test, type Page } from "@playwright/test"

type HeaderMap = Record<string, string>
type Route = { src?: string; headers?: HeaderMap }

const config = JSON.parse(readFileSync(path.resolve("vercel.json"), "utf8")) as {
  routes: Route[]
}
const contentSecurityPolicy =
  config.routes.find((route) => route.headers?.["Content-Security-Policy"])?.headers?.[
    "Content-Security-Policy"
  ] ?? ""

async function enforcePolicy(page: Page) {
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() !== "document") {
      await route.continue()
      return
    }
    const response = await route.fetch()
    const headers = response.headers()
    headers["content-security-policy"] = contentSecurityPolicy
    await route.fulfill({ response, headers })
  })
}

test("enforced CSP allows the built pages and blocks inline scripts", async ({ page }) => {
  expect(contentSecurityPolicy).toContain("script-src")
  const violations: string[] = []
  page.on("console", (message) => {
    if (/content security policy/i.test(message.text())) {
      violations.push(message.text())
    }
  })

  await enforcePolicy(page)
  for (const path of ["/", "/contact", "/projects"]) {
    await page.goto(path)
    await expect(page.locator("h1")).toBeVisible()
  }

  const jsonLd = await page.locator('script[type="application/ld+json"]').count()
  expect(jsonLd).toBeGreaterThan(0)
  expect(violations).toEqual([])

  const inlineRan = await page.evaluate(() => {
    const script = document.createElement("script")
    script.textContent = "window.__cspInline = true"
    document.body.appendChild(script)
    return (window as Window & { __cspInline?: boolean }).__cspInline === true
  })
  expect(inlineRan).toBe(false)
  expect(violations.some((entry) => /inline script/i.test(entry))).toBe(true)
})
