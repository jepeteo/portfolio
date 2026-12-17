import { describe, expect, it } from "vitest"
import {
  adjacentCaseStudies,
  featuredCaseStudies,
  projectImageSrc,
  typicalRescueEngagement,
} from "./caseStudies"

describe("featured case studies", () => {
  it("does not present the technical rescue example as completed client evidence", () => {
    expect(
      featuredCaseStudies.some((study) => study.id === "technical-rescue")
    ).toBe(false)
    expect(typicalRescueEngagement.label).toBe("Typical workflow")
    expect(typicalRescueEngagement.note.toLowerCase()).toContain("not a named")
  })

  it("uses absolute project image paths", () => {
    expect(projectImageSrc("stoneyholidaylets")).toBe(
      "/images/projects/stoneyholidaylets.webp"
    )
    expect(projectImageSrc()).toBeUndefined()
  })

  it("presents Plinical as a launched SaaS and Stoney as a live WordPress case", () => {
    const mtx = featuredCaseStudies.find((study) => study.id === "mtx-clinic-app")
    const stoney = featuredCaseStudies.find(
      (study) => study.id === "stoney-holiday-lets"
    )

    expect(mtx?.title).toBe("Plinical")
    expect(mtx?.id).toBe("mtx-clinic-app")
    expect(mtx?.confidential).not.toBe(true)
    expect(mtx?.url).toBeUndefined()
    expect(mtx?.outcome).toBeUndefined()
    expect(mtx?.status).toContain("Publicly launched")
    expect(mtx?.projectType).toContain("Staff-focused clinic management SaaS")
    expect(mtx?.constraints).toContain("customer data stay confidential")
    expect(mtx?.approach).toContain("centralizes")
    const mtxText = JSON.stringify(mtx).toLowerCase()
    expect(mtxText).not.toContain("pre-launch")
    expect(mtxText).not.toContain("launch readiness")
    expect(mtxText).not.toContain("not a public product")
    expect(mtxText).not.toContain("not public")
    expect(mtxText).not.toContain("production")
    expect(mtxText).not.toContain("patient")
    expect(stoney?.url).toContain("stoneyholidaylets")
    expect(stoney?.imageSlug).toBeTruthy()
    expect(featuredCaseStudies[0]?.id).toBe("mtx-clinic-app")
    expect(adjacentCaseStudies("mtx-clinic-app").next?.id).toBe(
      "stoney-holiday-lets"
    )
  })
})
