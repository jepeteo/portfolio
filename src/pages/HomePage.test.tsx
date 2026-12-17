import { describe, expect, it } from "vitest"
import { homeBelowFoldOrder } from "../content/homeSectionOrder"

describe("homepage section order", () => {
  it("leads with credibility and engineering before commercial services", () => {
    expect(homeBelowFoldOrder).toEqual([
      "proof",
      "featured-case-studies",
      "engineering-direction",
      "service-paths",
      "experience-preview",
      "process",
      "certificates-preview",
      "contact-cta",
    ])
  })
})
