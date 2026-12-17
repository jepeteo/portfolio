import fs from "node:fs"
import path from "node:path"
import { listPublicProjectPages } from "./listPublicProjectPages.mjs"

const root = process.cwd()
const files = [
  "src/assets/myProjects.json",
  "src/assets/clientProjects.json",
  "src/assets/personalProjects.json",
]

const issues = []

for (const relativePath of files) {
  const fullPath = path.join(root, relativePath)
  const raw = fs.readFileSync(fullPath, "utf8")
  const data = JSON.parse(raw)

    const seenName = new Set()
  const seenUrl = new Set()
  const seenId = new Set()

  data.forEach((project, index) => {
    const row = `${relativePath}[${index}]`
    const name = (project.prName || project.title || "").trim()
    const description = (project.prDescription || project.description || "").trim()
    const url = (project.prUrl || project.url || "").trim().toLowerCase()
    const id = typeof project.id === "string" ? project.id.trim() : ""

    if (!name) issues.push(`${row}: missing project name`)
    if (!description) issues.push(`${row}: empty description`)
    if (!id) issues.push(`${row}: missing permanent id`)
    if (id && seenId.has(id)) issues.push(`${row}: duplicate id "${id}"`)
    if (name && seenName.has(name.toLowerCase()))
      issues.push(`${row}: duplicate name "${name}"`)
    if (url && seenUrl.has(url)) issues.push(`${row}: duplicate url "${url}"`)
    if ((project.prName || "").endsWith(" ") || (project.title || "").endsWith(" "))
      issues.push(`${row}: trailing whitespace in name`)

    if (name) seenName.add(name.toLowerCase())
    if (url) seenUrl.add(url)
    if (id) seenId.add(id)
  })
}

const frozenPath = path.join(root, "src/content/frozenPublicSlugs.json")
const frozenSlugs = JSON.parse(fs.readFileSync(frozenPath, "utf8"))
const publicSlugs = listPublicProjectPages()
  .map((page) => page.slug)
  .sort()
const expectedSlugs = [...frozenSlugs].sort()

if (publicSlugs.includes("mtx-clinic-app")) {
  issues.push("public project pages still include /projects/mtx-clinic-app")
}
if (!publicSlugs.includes("plinical")) {
  issues.push("public project pages are missing /projects/plinical")
}
if (JSON.stringify(publicSlugs) !== JSON.stringify(expectedSlugs)) {
  issues.push(
    "listPublicProjectPages() does not match src/content/frozenPublicSlugs.json"
  )
}

if (issues.length > 0) {
  console.error("Project data validation failed:\n")
  issues.forEach((issue) => console.error(`- ${issue}`))
  process.exit(1)
}

console.log("Project data validation passed.")
