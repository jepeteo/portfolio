import React, { useEffect } from "react"
import { inject } from "@vercel/analytics"
import { injectSpeedInsights } from "@vercel/speed-insights"

function isLocalHost() {
  const host = window.location.hostname
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]"
}

/**
 * Loads Vercel Web Analytics and Speed Insights after hydration.
 * The component always renders null, so the application tree never swaps
 * and prerendered HTML is not remounted when measurement starts.
 * Local development and localhost previews skip the scripts to avoid
 * requests for /_vercel/insights/script.js.
 */
export const VercelIntegrations: React.FC = () => {
  useEffect(() => {
    if (import.meta.env.DEV || isLocalHost()) return
    try {
      inject({ framework: "react", debug: false, mode: "production" })
      injectSpeedInsights({ framework: "react", debug: false })
    } catch {
      // Measurement must not affect the site.
    }
  }, [])

  return null
}
