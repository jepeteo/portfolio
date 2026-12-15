import { describe, expect, it } from "vitest"
import { serviceBrandLinks } from "./brandLinks"

describe("service brand links", () => {
  it("renders Techverse at the confirmed URL with no tracking parameters", () => {
    const techverse = serviceBrandLinks.find((link) => link.brand === "techverse")
    expect(techverse).toMatchObject({
      name: "Techverse",
      href: "https://techverse.agency",
    })
    for (const link of serviceBrandLinks) {
      expect(link.href).not.toContain("?")
      expect(link.href.startsWith("https://")).toBe(true)
    }
    expect(serviceBrandLinks.map((link) => link.brand)).toEqual([
      "mtx",
      "jepeteo",
      "techverse",
    ])
  })
})
