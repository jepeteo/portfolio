import React from "react"
import V2PageHero from "../components/ui/V2PageHero"
import HomeFAQ from "../components/sections/HomeFAQ"
import Bio from "../components/sections/Bio"
import Skills from "../components/sections/Skills"
import { useRoutePageMeta } from "../hooks/useRoutePageMeta"
import { site } from "../config/site"

const AboutPage: React.FC = () => {
  useRoutePageMeta("/about")

  return (
    <div>
      <V2PageHero
        id="about-hero"
        eyebrow="About"
        title={`${site.name}, ${site.title}.`}
        subtitle={`${site.workMode}. ${site.yearsSentence}`}
      />
      <Bio />
      <Skills />
      <HomeFAQ />
    </div>
  )
}

export default AboutPage
