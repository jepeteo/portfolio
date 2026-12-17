import { describe, expect, it } from "vitest"
import {
  adjacentCaseStudies,
  caseStudyPath,
  featuredCaseStudies,
  permanentProjectRedirects,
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

  it("keeps Plinical launched and factual, and Stoney as a live WordPress case", () => {
    const plinical = featuredCaseStudies.find((study) => study.id === "plinical")
    const portfolio = featuredCaseStudies.find(
      (study) => study.id === "portfolio-website"
    )
    const stoney = featuredCaseStudies.find(
      (study) => study.id === "stoney-holiday-lets"
    )
    const plinicalCopy = JSON.stringify(plinical).toLowerCase()

    expect(plinical?.title).toBe("Plinical")
    expect(caseStudyPath(plinical!)).toBe("/projects/plinical")
    expect(plinical?.confidential).not.toBe(true)
    expect(plinical?.url).toBeUndefined()
    expect(plinical?.status).toContain("Publicly launched")
    expect(plinical?.projectType).toContain("Staff-focused clinic management SaaS")
    expect(plinical?.constraints).toContain("customer data stay confidential")
    expect(plinical?.approach).toContain("centralizes")
    expect(plinical?.stack).toEqual([
      "Next.js",
      "TypeScript",
      "Tailwind",
      "Role-based access",
    ])
    expect(plinicalCopy).not.toContain("pre-launch")
    expect(plinicalCopy).not.toContain("launch readiness")
    expect(plinicalCopy).not.toContain("not a public product")
    expect(plinicalCopy).not.toContain("not public")
    expect(plinicalCopy).not.toContain("production")
    expect(plinicalCopy).not.toContain("patient")
    expect(plinicalCopy).not.toMatch(/hipaa|gdpr|iso\s*27001/)
    expect(plinicalCopy).not.toMatch(/\d+(\.\d+)?\s*%/)
    expect(portfolio?.title).toBe("theodorosmentis.com")
    expect(portfolio?.url).toBe("https://theodorosmentis.com/")
    expect(portfolio?.engineeringDecisions?.toLowerCase()).toContain(
      "content-security-policy"
    )
    expect(portfolio?.engineeringDecisions?.toLowerCase()).not.toContain(
      "report-only"
    )
    expect(stoney?.url).toContain("stoneyholidaylets")
    expect(stoney?.imageSlug).toBeTruthy()
    expect(featuredCaseStudies.map((study) => study.id)).toEqual([
      "plinical",
      "portfolio-website",
      "stoney-holiday-lets",
    ])
    expect(adjacentCaseStudies("plinical").next?.id).toBe("portfolio-website")
    expect(permanentProjectRedirects).toEqual([
      {
        source: "/projects/mtx-clinic-app",
        destination: "/projects/plinical",
        status: 308,
      },
    ])
  })
})
