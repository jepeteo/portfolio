import { describe, expect, it } from "vitest"
import {
  JEPEEO_PUBLIC_DESCRIPTION,
  projectPageMetaDescription,
  truncateMetaDescription,
} from "./projectMetaDescription.js"

describe("projectPageMetaDescription", () => {
  it("prefers the routeMeta description when one exists", () => {
    expect(
      projectPageMetaDescription({
        slug: "mtx-clinic-app",
        title: "MTX Clinic App",
        description: "A different sentence.",
        routeDescription: "Private Next.js clinic operations application.",
      })
    ).toBe("Private Next.js clinic operations application.")
  })

  it("uses the public Jepeteo line instead of the raw archive blurb", () => {
    const description = projectPageMetaDescription({
      slug: "jepeteo",
      title: "Jepeteo",
      description:
        "Features 24/7 availability, security monitoring, and 20+ years experience serving 1000+ satisfied clients.",
    })

    expect(description).toBe(JEPEEO_PUBLIC_DESCRIPTION)
    expect(description.toLowerCase()).not.toContain("24/7")
    expect(description.toLowerCase()).not.toContain("1000+")
  })

  it("truncates long archive descriptions on a word boundary", () => {
    const full =
      "A professional yacht painting and refinishing service that restores hulls, decks and brightwork for owners who want a durable finish."
    const description = projectPageMetaDescription({
      slug: "project-24-ariston",
      title: "Ariston",
      description: full.repeat(3),
    })

    expect(description.length).toBeLessThanOrEqual(160)
    expect(description.endsWith(" ")).toBe(false)
    expect(description.split(" ").pop()?.length).toBeGreaterThan(1)
    expect(truncateMetaDescription("Short line.")).toBe("Short line.")
  })

  it("falls back when an archive record has no description", () => {
    expect(
      projectPageMetaDescription({
        slug: "empty",
        title: "Empty Project",
        description: "   ",
      })
    ).toBe(
      "Empty Project is listed in Theodoros Mentis's public project archive."
    )
  })
})
