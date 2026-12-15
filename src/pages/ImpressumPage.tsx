import React from "react"
import { Link } from "react-router-dom"
import V2PageHero from "../components/ui/V2PageHero"
import { useRoutePageMeta } from "../hooks/useRoutePageMeta"

const sectionTitle =
  "mt-10 font-display text-2xl font-bold tracking-tight text-[var(--v2-text)]"
const copy = "mt-3 text-base leading-relaxed text-[var(--v2-muted)]"

const ImpressumPage: React.FC = () => {
  useRoutePageMeta("/impressum")

  return (
    <div>
      <V2PageHero
        id="impressum-hero"
        eyebrow="Impressum"
        title="Legal notice"
        subtitle="Service provider and the person responsible for the content of this site."
        compact
      />
      <article className="container mx-auto max-w-3xl px-6 pb-20">
        <h2 className={sectionTitle}>Service provider</h2>
        <p className={copy}>
          MTX Studio Ltd
          <br />
          Bartle House, 9 Oxford Court
          <br />
          Manchester, M2 3WQ
          <br />
          England
        </p>
        <p className={copy}>
          Private limited company registered in England and Wales. Company
          number 15856187 (Companies House). Director: Theodoros Mentis. The
          company is not VAT registered.
        </p>
        <p className={copy}>
          Email:{" "}
          <a
            href="mailto:contact@theodorosmentis.com"
            className="font-bold text-[var(--v2-brand)] underline-offset-2 hover:underline"
          >
            contact@theodorosmentis.com
          </a>
        </p>

        <h2 className={sectionTitle}>Responsible for content</h2>
        <p className={copy}>
          Theodoros Mentis, at the address above, is responsible for the
          content of this site.
        </p>

        <h2 className={sectionTitle}>Liability for links</h2>
        <p className={copy}>
          This site links to other websites. Their operators are responsible
          for their own content. A link is not an endorsement of that content.
        </p>

        <p className={copy}>
          <Link
            to="/privacy"
            className="font-bold text-[var(--v2-brand)] underline-offset-2 hover:underline"
          >
            Privacy notice
          </Link>
        </p>
      </article>
    </div>
  )
}

export default ImpressumPage
