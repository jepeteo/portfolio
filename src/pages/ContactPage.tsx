import React from "react"
import V2PageHero from "../components/ui/V2PageHero"
import Contact from "../components/sections/Contact"
import { useRoutePageMeta } from "../hooks/useRoutePageMeta"
import { RESPONSE_COPY } from "../config/publicClaims.js"

const ContactPage: React.FC = () => {
  useRoutePageMeta("/contact")

  return (
    <div>
      <V2PageHero
        id="contact-hero"
        eyebrow="Contact"
        title="Discuss a contract, or tell me what broke."
        subtitle={RESPONSE_COPY}
        compact
      />
      <Contact />
    </div>
  )
}

export default ContactPage
