import { describe, expect, it } from "vitest"
import { FINTECH_SPECIALIZATION } from "../config/publicClaims.js"
import jobs from "../assets/jobExperience.json"
import { normalizeCertificates } from "./certificateModel"
import {
  engineeringCatalog,
  engineeringGroups,
  fintechLearning,
  fintechPath,
} from "./engineeringCatalog"

describe("engineering catalog", () => {
  it("lists production applications before tools and experiments", () => {
    expect(engineeringCatalog.map((entry) => entry.id)).toEqual([
      "plinical",
      "portfolio-website",
      "url-shortener",
      "notes-app",
      "color-palette-generator",
    ])
    expect(engineeringCatalog[0]?.href).toBe("/projects/plinical")
    expect(engineeringCatalog[1]?.href).toBe("/projects/portfolio-website")
    expect(engineeringCatalog[1]?.title).toBe("theodorosmentis.com")
    expect(engineeringCatalog.some((entry) => entry.id === "mtx-studio")).toBe(
      false
    )
    expect(engineeringCatalog.some((entry) => entry.confidential)).toBe(false)
    expect(engineeringCatalog.length).toBeLessThan(10)
    expect(engineeringGroups[0]?.title).toBe("Production applications & SaaS")
    expect(engineeringGroups.every((group) => group.items.length > 0)).toBe(true)
  })

  it("keeps the fintech path as learning, not invented jobs", () => {
    expect(fintechPath.futureCategories.length).toBeGreaterThan(0)
    expect(fintechPath.roadmapHeading).toBe("Current learning roadmap")
    expect(fintechPath.roadmapBody.toLowerCase()).not.toContain("bank")
    expect(fintechPath.roadmapBody.toLowerCase()).not.toContain("employed")
    expect(fintechPath.body).toBe(FINTECH_SPECIALIZATION)
    expect(fintechPath.body.toLowerCase()).not.toContain("bank")
    expect(fintechPath.roadmapBody.toLowerCase()).not.toMatch(/regulat|bank|employed/)
    const plinical = engineeringCatalog.find((entry) => entry.id === "plinical")
    expect(plinical?.confidential).not.toBe(true)
    expect(plinical?.summary.toLowerCase()).not.toContain("pre-launch")
    const experience = JSON.stringify(jobs).toLowerCase()
    expect(experience).toContain("publicly launched")
    expect(experience).not.toContain("pre-launch")
    expect(experience).not.toContain("launch readiness")
  })

  it("curates verified fintech learning without Unity-first padding", () => {
    expect(fintechLearning.length).toBeGreaterThan(0)
    expect(fintechLearning.length).toBeLessThanOrEqual(8)
    expect(fintechLearning[0]?.id).toMatch(/csharp|learning-csharp/)
    expect(fintechLearning.every((cert) => Boolean(cert.credentialUrl))).toBe(
      true
    )
    expect(fintechLearning.some((cert) => cert.id.startsWith("unity-"))).toBe(
      false
    )
    expect(normalizeCertificates().length).toBeGreaterThanOrEqual(69)
  })
})
