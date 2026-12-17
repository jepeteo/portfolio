import { describe, expect, it } from "vitest"
import vercelConfig from "../../vercel.json"
import frozenSlugs from "./frozenPublicSlugs.json"
import { routeMeta } from "../config/routeMeta.js"
import {
  caseStudyPath,
  caseStudySlug,
  featuredCaseStudies,
  permanentProjectRedirects,
} from "./caseStudies"
import { engineeringCatalog } from "./engineeringCatalog"
import {
  allNormalizedProjects,
  normalizeWordPressProject,
} from "./projectTaxonomy"
import { wordpressProjects } from "./projects"

type VercelRedirect = {
  source?: string
  destination?: string
  permanent?: boolean
}

type VercelRoute = {
  src?: string
  status?: number
  headers?: { Location?: string }
}

const vercel = vercelConfig as {
  redirects?: VercelRedirect[]
  routes?: VercelRoute[]
}

describe("stable project identity", () => {
  it("matches the frozen public slug list", () => {
    const live = new Set([
      ...allNormalizedProjects().map((project) => project.slug),
      ...featuredCaseStudies.map((study) => caseStudySlug(study)),
    ])

    expect([...live].sort()).toEqual(frozenSlugs)
  })

  it("rejects duplicate ids and slugs", () => {
    const projects = allNormalizedProjects()
    const ids = projects.map((project) => project.id)
    const slugs = projects.map((project) => project.slug)

    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const project of projects) {
      expect(project.slug).toBe(project.id)
      expect(project.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      expect(project.collection).toBeTruthy()
    }
  })

  it("keeps a wordpress slug when that record moves in the archive", () => {
    const reversed = [...wordpressProjects].reverse()
    reversed.forEach((project, index) => {
      expect(normalizeWordPressProject(project).slug).toBe(project.id)
      expect(project.id.startsWith(`project-${index}-`)).toBe(false)
    })
  })

  it("resolves case-study routes and the Plinical 308", () => {
    const routable = new Set([
      ...allNormalizedProjects().map((project) => `/projects/${project.slug}`),
      ...featuredCaseStudies.map((study) => caseStudyPath(study)),
    ])

    for (const study of featuredCaseStudies) {
      const pathName = caseStudyPath(study)
      expect(routable.has(pathName)).toBe(true)
      expect(routeMeta[pathName]?.canonicalPath).toBe(pathName)
    }

    for (const entry of engineeringCatalog) {
      expect(routable.has(entry.href), entry.href).toBe(true)
    }

    for (const redirect of permanentProjectRedirects) {
      expect(routable.has(redirect.destination)).toBe(true)
      expect(routeMeta[redirect.source]).toBeUndefined()
      expect(redirect.status).toBe(308)
    }

    const canonicals = Object.values(routeMeta).map((meta) => meta.canonicalPath)
    expect(new Set(canonicals).size).toBe(canonicals.length)

    expect(
      vercel.redirects?.find(
        (redirect) => redirect.source === "/projects/mtx-clinic-app"
      )
    ).toMatchObject({
      destination: "/projects/plinical",
      permanent: true,
    })
    expect(
      vercel.routes?.find((route) => route.src === "/projects/mtx-clinic-app")
    ).toMatchObject({
      status: 308,
      headers: { Location: "/projects/plinical" },
    })
  })

  it("classifies known work without inventing Octavalue or Deyteros", () => {
    const projects = allNormalizedProjects()
    const byId = new Map(projects.map((project) => [project.id, project]))

    expect(byId.get("url-shortener")?.collection).toBe("production")
    expect(byId.get("url-shortener")?.url).toContain("mikrouli.link")
    expect(byId.get("portfolio-website")?.collection).toBe("production")
    expect(byId.get("notes-app")?.collection).toBe("open-source")
    expect(byId.get("color-palette-generator")?.collection).toBe("experiment")
    expect(byId.get("mtx-studio")?.collection).toBe("client-employer")
    expect(
      projects
        .filter((project) => project.source === "wordpress")
        .every((project) => project.collection === "wordpress-archive")
    ).toBe(true)

    const blob = JSON.stringify(projects).toLowerCase()
    expect(blob).not.toContain("octavalue")
    expect(blob).not.toContain("deyteros")
  })
})
