import { render } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { site } from "./site"
import { SITE_EMAIL, SITE_URL, buildRouteJsonLd, prerenderRoutes } from "./routeMeta.js"
import {
  APPROVED_SAME_AS,
  AVAILABILITY_LABEL,
  MTX_CARD_DESCRIPTION,
  PROJECT_COUNT_PHRASE,
  WORK_MODE,
  YEARS_LABEL,
  YEARS_SENTENCE,
} from "./publicClaims.js"
import { homeFaq } from "../content/homeFaq.js"
import clientProjects from "../assets/clientProjects.json"
import Hero from "../components/sections/Hero"
import ProofHighlights from "../components/sections/ProofHighlights"
import { ExperienceStatsComponent } from "../components/sections/experience/ExperienceStats"
import { ThemeProvider } from "../context/ThemeContext"

const FORBIDDEN_YEAR_TOTAL = /(?<!1)(?:18|15|20)\+\s*years|\b18\+|172\+|390\+/i

function renderedClaimText() {
  const hero = render(
    <ThemeProvider>
      <MemoryRouter>
        <Hero />
        <ProofHighlights />
        <ExperienceStatsComponent
          stats={{
            totalYears: 21,
            freelanceYears: 16,
            employmentYears: 21,
            totalProjects: 400,
            currentRoles: 1,
            topTechnologies: [],
          }}
          isDark={false}
        />
      </MemoryRouter>
    </ThemeProvider>
  )
  return hero.container.textContent ?? ""
}

describe("site identity", () => {
  it("uses the canonical domain email and profile URLs", () => {
    expect(site.email).toBe(SITE_EMAIL)
    expect(site.email).toBe("contact@theodorosmentis.com")
    expect(site.url).toBe(SITE_URL)
    expect(site.social.github).toBe("https://github.com/jepeteo")
    expect(site.social.linkedin).toBe("https://www.linkedin.com/in/thmentis/")
    expect([...APPROVED_SAME_AS]).toEqual([
      site.social.github,
      site.social.linkedin,
    ])
    expect(site.cvPath).toBe("/cv/Theodoros-Mentis-CV.pdf")
    expect(site.cvDownloadName).toBe("Theodoros_Mentis_CV_EN.pdf")
  })

  it("keeps owner-approved career claims as a single source of truth", () => {
    expect(site.stats.yearsExperience).toBe(16)
    expect(site.stats.yearsExperienceLabel).toBe(YEARS_LABEL)
    expect(site.stats.yearsExperienceLabel).toBe("16+")
    expect(site.yearsSentence).toBe(YEARS_SENTENCE)
    expect(site.stats.projectCount).toBe(400)
    expect(site.stats.projectCountLabel).toBe("400+")
    expect(site.stats.projectCountPhrase).toBe(PROJECT_COUNT_PHRASE)
    expect(site.stats).not.toHaveProperty("clientCount")
    expect(site.stats).not.toHaveProperty("clientCountLabel")
    expect(site.availability).toBe(AVAILABILITY_LABEL)
    expect(site.workMode).toBe(WORK_MODE)
    expect(site.mtxCardDescription).toBe(MTX_CARD_DESCRIPTION)
  })

  it("exposes a consistent professional title and work mode", () => {
    expect(site.name).toBe("Theodoros Mentis")
    expect(site.title).toBe("Senior Full-Stack Engineer")
    expect(site.location.label).toBe("Berlin, Germany")
    expect(site.workMode).toBe("Berlin, remote across Europe")
  })

  it("does not render a career-years figure other than 16+", () => {
    const text = renderedClaimText()
    expect(text).toContain("16+")
    expect(text).toContain(YEARS_SENTENCE)
    expect(text).toContain("400+")
    expect(text).toContain(AVAILABILITY_LABEL)
    expect(text).toContain(WORK_MODE)
    expect(text).not.toMatch(FORBIDDEN_YEAR_TOTAL)
    expect(text).not.toMatch(/\d+\+ years employment/)
    expect(text).not.toMatch(/clients served/i)

    const faq = homeFaq.map((item) => item.answer).join(" ")
    expect(faq).toContain(YEARS_SENTENCE)
    expect(faq).toContain(PROJECT_COUNT_PHRASE)
    expect(faq).not.toMatch(FORBIDDEN_YEAR_TOTAL)
    expect(faq).not.toMatch(/clients/i)
  })

  it("keeps the MTX Studio card on the approved description", () => {
    const mtx = clientProjects.find((project) => project.id === "mtx-studio")
    expect(mtx?.type).toBe("own-company")
    expect(mtx?.description).toBe(MTX_CARD_DESCRIPTION)
  })
})

describe("shared schema claims", () => {
  it("uses one Person and ProfessionalService, with the approved area served", () => {
    const graphs = prerenderRoutes.map(
      (route) => buildRouteJsonLd(route)["@graph"] as Record<string, unknown>[]
    )
    const personOf = (nodes: Record<string, unknown>[]) =>
      nodes.find((node) => node["@type"] === "Person")
    const serviceOf = (nodes: Record<string, unknown>[]) =>
      nodes.find((node) => node["@type"] === "ProfessionalService")

    const firstPerson = JSON.stringify(personOf(graphs[0]))
    const firstService = JSON.stringify(serviceOf(graphs[0]))

    for (const nodes of graphs) {
      expect(JSON.stringify(personOf(nodes))).toBe(firstPerson)
      expect(JSON.stringify(serviceOf(nodes))).toBe(firstService)
      walk(nodes, (node) => {
        expect(node).not.toHaveProperty("aggregateRating")
        expect(node).not.toHaveProperty("review")
        expect(node).not.toHaveProperty("telephone")
        expect(node).not.toHaveProperty("streetAddress")
        expect(node.worksFor).toBeUndefined()
        const area = node.areaServed as { name?: string } | undefined
        if (area) expect(area.name).toBe(WORK_MODE)
      })
    }

    const person = personOf(graphs[0]) as { sameAs?: string[] }
    expect(person.sameAs).toEqual([...APPROVED_SAME_AS])
  })
})

function walk(
  value: unknown,
  visit: (node: Record<string, unknown>) => void
) {
  if (!value || typeof value !== "object") return
  if (Array.isArray(value)) {
    value.forEach((item) => walk(item, visit))
    return
  }
  const node = value as Record<string, unknown>
  visit(node)
  Object.values(node).forEach((child) => walk(child, visit))
}
