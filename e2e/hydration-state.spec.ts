import { test, expect, type ConsoleMessage, type Page, type Request } from "@playwright/test"

const problemPattern =
  /hydrat|did not match|Minified React error #(418|423|425)|posthog/i

const privateText = /ada lovelace|ada@example\.com|checkout broke/i

function watchAnalyticsAndHydration(page: Page) {
  const problems: string[] = []
  const note = (text: string) => {
    if (problemPattern.test(text) || privateText.test(text)) problems.push(text)
  }
  page.on("console", (msg: ConsoleMessage) => note(msg.text()))
  page.on("pageerror", (error) => note(error.message))
  page.on("request", (request: Request) => {
    note(request.url())
    note(request.postData() || "")
  })
  return problems
}

test("contact form, theme, and navigation stay intact without hydration or analytics errors", async ({
  page,
  request,
}) => {
  const problems = watchAnalyticsAndHydration(page)

  const home = await request.get("/")
  expect(home.status()).toBe(200)
  expect((await home.text()).toLowerCase()).not.toContain("posthog")

  const privacy = await request.get("/privacy")
  expect(privacy.status()).toBe(200)
  const privacyHtml = (await privacy.text()).toLowerCase()
  expect(privacyHtml).not.toContain("posthog")
  expect(privacyHtml).toContain("vercel web analytics")

  await page.goto("/contact?type=engineering-contract")
  await expect(page.locator("#contact")).toBeVisible()
  await expect(page.locator("h1")).toBeVisible()

  const name = page.getByRole("textbox", { name: "Name *" })
  const email = page.getByRole("textbox", { name: "Email *" })
  const message = page.getByRole("textbox", { name: "Message *" })
  await name.fill("Ada Lovelace")
  await email.fill("ada@example.com")
  await message.fill("The checkout broke after the last update.")
  await expect(page.locator("#requestType")).toHaveValue("engineering-contract")

  const security = page.getByRole("group", { name: "Security check" })
  const securityText = (await security.innerText()).trim()
  expect(securityText.length).toBeGreaterThan(0)

  const theme = page.getByRole("button", { name: /switch to light mode/i })
  await theme.click()
  await expect(
    page.getByRole("button", { name: /switch to dark mode/i })
  ).toBeVisible()
  await expect
    .poll(() => page.evaluate(() => document.documentElement.classList.contains("dark")))
    .toBe(false)

  await expect(name).toHaveValue("Ada Lovelace")
  await expect(email).toHaveValue("ada@example.com")
  await expect(message).toHaveValue("The checkout broke after the last update.")
  await expect(page.locator("#requestType")).toHaveValue("engineering-contract")
  await expect
    .poll(async () => (await security.innerText()).trim())
    .toBe(securityText)
  await expect(page).toHaveURL(/\/contact\?type=engineering-contract/)

  await page.locator("footer a[href='/projects']").click()
  await expect(page).toHaveURL(/\/projects/)
  await expect(page.locator("h1")).toBeVisible()
  await expect(
    page.getByRole("button", { name: /switch to dark mode/i })
  ).toBeVisible()

  await page.locator("footer a[href='/contact']").click()
  await expect(page).toHaveURL(/\/contact$/)
  await expect(page.locator("#contact")).toBeVisible()
  await expect(
    page.getByRole("button", { name: /switch to dark mode/i })
  ).toBeVisible()

  expect(problems).toEqual([])
})
