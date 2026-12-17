// FAQ content shared by routeMeta (prerender) and HomeFAQ component.

import { PROJECT_COUNT_PHRASE, YEARS_SENTENCE } from "../config/publicClaims.js"

export const homeFaq = [
  {
    question: "What technologies does Theodoros Mentis specialize in?",
    answer:
      "Full-stack application development, SaaS products, APIs and integrations, databases and infrastructure, security, performance, reliability, WordPress and WooCommerce engineering, and automation. Fintech and financial systems are a developing specialization.",
  },
  {
    question: "How many projects has Theodoros Mentis completed?",
    answer:
      `${YEARS_SENTENCE} ${PROJECT_COUNT_PHRASE}. The same practice covers React and Next.js applications and support for business websites.`,
  },
  {
    question: "What types of projects does Theodoros Mentis work on?",
    answer:
      "SaaS products, business-critical web systems, API integrations, WordPress and WooCommerce engineering, and technical support for agencies and small businesses.",
  },
]

export function faqPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: homeFaq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  }
}
