import React from "react"
import { Link } from "react-router-dom"
import V2PageHero from "../components/ui/V2PageHero"
import { useRoutePageMeta } from "../hooks/useRoutePageMeta"
import { site } from "../config/site"

const sectionTitle =
  "mt-10 font-display text-2xl font-bold tracking-tight text-[var(--v2-text)]"
const copy = "mt-3 text-base leading-relaxed text-[var(--v2-muted)]"
const list = "mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-[var(--v2-muted)]"

const PrivacyPage: React.FC = () => {
  useRoutePageMeta("/privacy")

  return (
    <div>
      <V2PageHero
        id="privacy-hero"
        eyebrow="Privacy"
        title="Privacy notice"
        subtitle="What this site stores when you write in, and the services that process it."
        compact
      />
      <article className="container mx-auto max-w-3xl px-6 pb-20">
        <h2 className={sectionTitle}>Controller</h2>
        <p className={copy}>
          The controller is MTX Studio Ltd, Bartle House, 9 Oxford Court,
          Manchester, M2 3WQ, England. The site is operated by {site.name}.
          Privacy questions go to{" "}
          <a
            href="mailto:dpo@mtxstudio.com"
            className="font-bold text-[var(--v2-brand)] underline-offset-2 hover:underline"
          >
            dpo@mtxstudio.com
          </a>
          . The company is not VAT registered.
        </p>

        <h2 className={sectionTitle}>Contact form</h2>
        <p className={copy}>
          If you send the form, this site receives your name, email address,
          subject, message, and any optional request type, urgency, or website
          URL you choose to add. An engineering-contract enquiry does not ask
          for a budget. The page path is stored without the query string.
        </p>
        <p className={copy}>
          The message is emailed through Resend to {site.email}, with your
          address as the reply-to. Do not send passwords or secrets through
          the form or by email. Access is arranged separately.
        </p>
        <ul className={list}>
          <li>
            A honeypot field and a short timing check reject obvious automated
            submissions.
          </li>
          <li>
            Cloudflare Turnstile checks the form. The script loads from
            challenges.cloudflare.com.
          </li>
          <li>
            A first-party HttpOnly cookie named contact_csrf_token is set when
            the form loads. It is used only to check that the submission came
            from this site, and it is not used for advertising.
          </li>
          <li>
            The server counts submissions from the same connection so a burst
            of requests can be refused. That count stays in memory on the
            server instance and is not a browser identifier.
          </li>
        </ul>

        <h2 className={sectionTitle}>Analytics</h2>
        <p className={copy}>
          When analytics is enabled in production, PostHog loads from its EU
          host (eu.i.posthog.com) after the page is idle. Persistence is
          memory only: the site does not set a PostHog cookie and does not
          write an analytics identifier to local storage. Events use the page
          path, not the query string,
          and they do not include your name, email, or message. The events are
          call-to-action clicks, email clicks, form start, form error type,
          a successful form send, and clicks on the related-sites strip.
        </p>
        <p className={copy}>
          Vercel Web Analytics and Speed Insights run on the deployed site.
          They do not run in local development. Typefaces are self-hosted with
          the site.
        </p>
        <p className={copy}>
          A theme choice may be stored in local storage under the key theme.
          That is a display preference, not an analytics identifier.
        </p>

        <h2 className={sectionTitle}>Processors</h2>
        <ul className={list}>
          <li>Vercel, for hosting, Web Analytics, and Speed Insights.</li>
          <li>PostHog, EU host, when analytics is enabled.</li>
          <li>Resend, for the contact email.</li>
          <li>Cloudflare, for the Turnstile check.</li>
        </ul>

        <h2 className={sectionTitle}>Legal bases</h2>
        <ul className={list}>
          <li>
            Article 6(1)(b): using the details you send so the enquiry can be
            answered.
          </li>
          <li>
            Article 6(1)(f): the form checks, the CSRF cookie, the rate limit,
            and cookieless page analytics, to keep the form usable and to see
            which pages are used. There is no advertising profile.
          </li>
        </ul>

        <h2 className={sectionTitle}>Retention</h2>
        <p className={copy}>
          Messages stay in the contact inbox while the enquiry is open and for
          the business records that follow. This site does not keep a separate
          analytics database. You can ask for an enquiry to be deleted by
          emailing dpo@mtxstudio.com.
        </p>

        <h2 className={sectionTitle}>Your rights</h2>
        <p className={copy}>
          You can ask for access, correction, deletion, restriction, or a copy
          of the contact data, and you can object to the analytics described
          above. Email dpo@mtxstudio.com.
        </p>
        <p className={copy}>
          You can also complain to the UK Information Commissioner&apos;s
          Office (
          <a
            href="https://ico.org.uk/make-a-complaint/"
            className="font-bold text-[var(--v2-brand)] underline-offset-2 hover:underline"
            rel="noopener noreferrer"
          >
            ico.org.uk
          </a>
          ) and to the Berliner Beauftragte für Datenschutz und
          Informationsfreiheit (
          <a
            href="https://www.datenschutz-berlin.de/"
            className="font-bold text-[var(--v2-brand)] underline-offset-2 hover:underline"
            rel="noopener noreferrer"
          >
            datenschutz-berlin.de
          </a>
          ).
        </p>

        <p className={copy}>
          <Link
            to="/impressum"
            className="font-bold text-[var(--v2-brand)] underline-offset-2 hover:underline"
          >
            Impressum
          </Link>
        </p>
      </article>
    </div>
  )
}

export default PrivacyPage
