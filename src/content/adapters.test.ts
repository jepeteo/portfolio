import { describe, expect, it } from "vitest"
import {
  freelanceOverlapNote,
  jobIdFor,
  normalizeJobs,
  periodsOverlap,
} from "./experienceModel"
import {
  allNormalizedProjects,
  domainFromWordPressType,
  engineeringProjects,
  ownershipFromEmployer,
  projectTaxonomyLabel,
  publicEngineeringTracks,
  archiveImageSrc,
  workTypeFromTags,
} from "./projectTaxonomy"
import {
  certificateHighlight,
  certificateStats,
  featuredCertificateIds,
  getFeaturedCertificates,
  normalizeCertificates,
} from "./certificateModel"
import { hasTestimonials, testimonials } from "./testimonials"
import { evidenceLevelFromSkill } from "./skillsEvidence"
import type { Job } from "../types"

describe("experience model", () => {
  it("builds stable ids and tags Global Touch payments work", () => {
    const jobs = normalizeJobs()
    const freelance = jobs.find((job) => job.company === "Freelancer")
    const globalTouch = jobs.find((job) => job.company === "Global Touch")

    const mtx = jobs.find((job) => job.company === "MTX Studio Ltd")

    expect(freelance?.id).toBe("freelancer-01-2011")
    expect(freelance?.employmentType).toBe("freelance")
    expect(freelance?.current).toBe(true)
    expect(mtx?.title).toBe("Co-founder & Technical Director")
    expect(mtx?.from).toBe("07-2024")
    expect(mtx?.to).toBe("Present")
    expect(mtx?.current).toBe(true)
    expect(mtx?.workMode).toBe("remote")
    expect(mtx?.employmentType).toBe("full-time")
    expect(
      jobs.filter((job) => job.current).map((job) => job.company).sort()
    ).toEqual(["Freelancer", "MTX Studio Ltd"])
    expect(JSON.stringify(jobs)).not.toMatch(/50\+ satisfied clients|99% uptime|99\.5%|98% satisfaction/)
    expect(globalTouch?.financialDomains).toEqual(["payments"])
    expect(globalTouch?.overlapsFreelance).toBe(true)
    expect(jobIdFor({ company: "Example Bank", from: "09-2026" })).toBe(
      "example-bank-09-2026"
    )
  })

  it("treats overlapping freelance and employment as concurrent, not invalid", () => {
    const freelance: Job = {
      title: "Engineer",
      company: "Freelancer",
      from: "01-2011",
      to: "Present",
      description: "Freelance",
    }
    const employed: Job = {
      title: "Engineer",
      company: "Global Touch",
      from: "08-2023",
      to: "06-2024",
      description: "Employment",
    }

    expect(periodsOverlap(freelance, employed)).toBe(true)
    expect(freelanceOverlapNote.toLowerCase()).toContain("alongside")
  })
})

describe("project taxonomy", () => {
  it("maps WordPress employer codes and work types without collapsing dimensions", () => {
    expect(ownershipFromEmployer("fl")).toBe("client")
    expect(ownershipFromEmployer("gron")).toBe("employer")
    expect(domainFromWordPressType("E-Shop")).toBe("e-commerce")
    expect(workTypeFromTags("From scratch")).toBe("build")
    expect(workTypeFromTags("Redesign")).toBe("redesign")
    expect(workTypeFromTags("Maintenance")).toBe("maintenance")
    expect(workTypeFromTags("Technical audit")).toBe("audit")
  })

  it("keeps the full archive and isolates engineering work", () => {
    const all = allNormalizedProjects()
    const engineering = engineeringProjects()

    expect(all.length).toBeGreaterThan(120)
    expect(all.some((project) => project.source === "wordpress")).toBe(true)
    expect(all.some((project) => project.ownership === "client")).toBe(true)
    expect(all.some((project) => project.engineering)).toBe(true)
    expect(engineering.every((project) => project.engineering)).toBe(true)
    expect(all.some((project) => project.domain === "fintech")).toBe(false)
    expect(all.find((project) => project.id === "mtx-studio")?.engineering).toBe(
      false
    )
    expect(
      engineering.every((project) => publicEngineeringTracks[project.id])
    ).toBe(true)
    expect(engineering.length).toBeLessThan(10)
    expect(projectTaxonomyLabel("wordpress")).toBe("WordPress")
    expect(projectTaxonomyLabel("e-commerce")).toBe("E-commerce")
    expect(projectTaxonomyLabel("open-source")).toBe("Open source")
    expect(archiveImageSrc({ id: "notes-app" })).toBe(
      "/images/react-projects/jepenotes.webp"
    )
    expect(
      archiveImageSrc({ id: "stoney", imageSlug: "stoneyholidaylets" })
    ).toBe("/images/projects/stoneyholidaylets.webp")
  })
})

describe("certificate model", () => {
  it("preserves every certificate and does not invent proficiency levels", () => {
    const certificates = normalizeCertificates()
    const stats = certificateStats(certificates)
    const preview = getFeaturedCertificates(certificates, 8)

    expect(stats.total).toBe(certificates.length)
    expect(certificates.length).toBeGreaterThanOrEqual(69)
    expect(stats.currentYearCount).toBe(
      certificates.filter(
        (cert) => Number(cert.year) === new Date().getFullYear()
      ).length
    )
    expect(stats.latestCredentialYear).toBeGreaterThanOrEqual(2025)
    expect(certificateHighlight(stats).label.toLowerCase()).not.toContain(
      "this year"
    )
    expect(preview).toHaveLength(8)
    expect(certificates.every((cert) => cert.title && cert.issuer && cert.date)).toBe(
      true
    )
    expect(
      certificates.some((cert) =>
        Object.prototype.hasOwnProperty.call(cert, "level")
      )
    ).toBe(false)
  })

  it("curates a cross-disciplinary homepage certificate selection", () => {
    const preview = getFeaturedCertificates()
    const previewIds = preview.map((cert) => cert.id)

    expect(preview).toHaveLength(8)
    expect(previewIds).toEqual(featuredCertificateIds.slice(0, 8))
    const withoutPublicProof = [
      "ethical-hacking-intro",
      "centos-linux",
    ]
    expect(
      preview
        .filter((cert) => !withoutPublicProof.includes(cert.id))
        .every((cert) => Boolean(cert.credentialUrl))
    ).toBe(true)
    expect(
      preview
        .filter((cert) => withoutPublicProof.includes(cert.id))
        .every((cert) => !cert.credentialUrl && cert.verified === false)
    ).toBe(true)
    expect(
      preview.filter((cert) => /project management/i.test(cert.title)).length
    ).toBeLessThanOrEqual(1)
    expect(preview.some((cert) => cert.id.startsWith("unity-"))).toBe(false)
    expect(normalizeCertificates().length).toBeGreaterThanOrEqual(69)
  })

  it("does not link Lynda certificates that no longer resolve", () => {
    const retired = [
      "access-2016-learning",
      "ethical-hacking-intro",
      "wordpress-analytics-plugins",
      "centos-linux",
      "google-tag-manager",
      "seo-fundamentals",
      "seo-website-analysis",
    ]
    const certificates = normalizeCertificates()
    for (const id of retired) {
      const cert = certificates.find((item) => item.id === id)
      expect(cert?.title).toBeTruthy()
      expect(cert?.credentialUrl).toBeUndefined()
      expect(cert?.verified).toBe(false)
    }
    expect(
      certificates.some((cert) =>
        String(cert.credentialUrl || "").includes("lynda.com")
      )
    ).toBe(false)
  })
})

describe("testimonials and skills evidence", () => {
  it("does not expose placeholder testimonials", () => {
    expect(testimonials).toEqual([])
    expect(hasTestimonials()).toBe(false)
  })

  it("maps numeric skill data to evidence labels without requiring UI percentages", () => {
    expect(evidenceLevelFromSkill({ level: 95, experienceYears: 12 })).toBe(
      "core-production"
    )
    expect(evidenceLevelFromSkill({ level: 82, experienceYears: 4 })).toBe(
      "extensive"
    )
    expect(evidenceLevelFromSkill({ level: 70, experienceYears: 3 })).toBe(
      "working"
    )
    expect(evidenceLevelFromSkill({ level: 50, experienceYears: 1 })).toBe(
      "developing"
    )
  })
})
