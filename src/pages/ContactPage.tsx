import React from "react"
import V2PageHero from "../components/ui/V2PageHero"
import Contact from "../components/sections/Contact"
import { useRoutePageMeta } from "../hooks/useRoutePageMeta"

const ContactPage: React.FC = () => {
  useRoutePageMeta("/contact")

  return (
    <div>
      <V2PageHero
        id="contact-hero"
        eyebrow="Contact"
        title="Name, email, and what you need."
        subtitle="A website URL helps for fixes, DNS, and SEO. Optional selectors stay collapsed until you need them."
        compact
      />
      <Contact />
    </div>
  )
}

export default ContactPage
