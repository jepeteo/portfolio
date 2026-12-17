import { expect, test, type Page } from "@playwright/test"

async function tabToMenu(page: Page) {
  const menuButton = page
    .locator("header")
    .getByRole("button", { name: /navigation menu/i })
  for (let step = 0; step < 25; step += 1) {
    if (await menuButton.evaluate((element) => element === document.activeElement)) {
      return menuButton
    }
    await page.keyboard.press("Tab")
  }
  return menuButton
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  )
  expect(overflow).toBeLessThanOrEqual(1)
}

test("keyboard users can open, trap, and close the mobile navigation", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const target = window as Window & { __vibrateCount?: number }
    target.__vibrateCount = 0
    navigator.vibrate = () => {
      target.__vibrateCount = (target.__vibrateCount ?? 0) + 1
      return true
    }
  })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")

  const menuButton = await tabToMenu(page)
  await expect(menuButton).toBeFocused()
  await page.keyboard.press("Enter")

  const dialog = page.getByRole("dialog", { name: "Menu" })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole("button", { name: "Close navigation menu" })).toBeFocused()
  await expect
    .poll(() => page.evaluate(() => document.getElementById("root")?.hasAttribute("inert")))
    .toBe(true)

  await page.evaluate(() => {
    document.querySelector("header a")?.focus()
  })
  await expect
    .poll(() =>
      page.evaluate(() => {
        const menu = document.getElementById("mobile-menu")
        return Boolean(menu?.contains(document.activeElement))
      })
    )
    .toBe(true)

  for (let step = 0; step < 12; step += 1) {
    await page.keyboard.press("Tab")
    const inside = await page.evaluate(() => {
      const menu = document.getElementById("mobile-menu")
      return Boolean(menu?.contains(document.activeElement))
    })
    expect(inside).toBe(true)
  }

  await page.keyboard.press("Shift+Tab")
  const stillInside = await page.evaluate(() => {
    const menu = document.getElementById("mobile-menu")
    return Boolean(menu?.contains(document.activeElement))
  })
  expect(stillInside).toBe(true)

  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(menuButton).toBeFocused()
  await expect
    .poll(() => page.evaluate(() => document.body.style.overflow))
    .toBe("")
  await expect
    .poll(() => page.evaluate(() => document.documentElement.style.overflow))
    .toBe("")
  await expect
    .poll(() => page.evaluate(() => document.getElementById("root")?.hasAttribute("inert")))
    .toBe(false)

  await page.mouse.wheel(0, 800)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100)
  await expect
    .poll(() => page.evaluate(() => (window as Window & { __vibrateCount?: number }).__vibrateCount ?? 0))
    .toBe(0)
  await expectNoHorizontalOverflow(page)
})

test("mobile navigation fits short viewports and releases the scroll lock", async ({
  page,
}) => {
  for (const viewport of [
    { width: 320, height: 480 },
    { width: 360, height: 500 },
    { width: 390, height: 640 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto("/")
    await expectNoHorizontalOverflow(page)

    const menuButton = page
      .locator("header")
      .getByRole("button", { name: "Open navigation menu" })
    await menuButton.focus()
    await page.keyboard.press("Enter")

    const dialog = page.getByRole("dialog", { name: "Menu" })
    const closeButton = dialog.getByRole("button", { name: "Close navigation menu" })
    await expect(closeButton).toBeVisible()
    const closeBox = await closeButton.boundingBox()
    expect(closeBox).not.toBeNull()
    expect(closeBox!.y).toBeGreaterThanOrEqual(0)
    expect(closeBox!.y + closeBox!.height).toBeLessThanOrEqual(viewport.height + 1)

    const contact = dialog.getByRole("link", { name: /contact/i })
    await contact.scrollIntoViewIfNeeded()
    await expect(contact).toBeVisible()
    await expectNoHorizontalOverflow(page)

    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("")
    await page.mouse.wheel(0, 600)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(40)
    await page.evaluate(() => window.scrollTo(0, 0))
  }
})
