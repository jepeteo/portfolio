import * as React from "react"
import * as ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "./App.tsx"
import { preloadInitialRoute } from "./routeChunks"
import "/src/index.css"

const posthogKey = import.meta.env.VITE_PUBLIC_POSTHOG_KEY
const posthogHost =
  import.meta.env.VITE_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com"

const isLocalHost = (hostname: string) =>
  hostname === "localhost" ||
  hostname === "127.0.0.1" ||
  hostname === "[::1]"

const posthogEnabled =
  import.meta.env.VITE_ENABLE_POSTHOG === "true" &&
  !import.meta.env.DEV &&
  typeof window !== "undefined" &&
  !isLocalHost(window.location.hostname)

// Deferred PostHog wrapper - loads analytics after page is interactive
const DeferredPostHogProvider = React.lazy(() =>
  import("posthog-js/react").then((module) => ({
    default: ({ children }: { children: React.ReactNode }) => (
      <module.PostHogProvider
        apiKey={posthogKey!}
        options={{
          api_host: posthogHost,
          capture_pageview: false,
          disable_session_recording: true,
          persistence: "memory",
          disable_persistence: true,
          person_profiles: "identified_only",
          loaded: () => {
            // Production-only path; no console noise in local/dev.
          },
        }}
      >
        {children}
      </module.PostHogProvider>
    ),
  }))
)

// Component that defers PostHog until after hydration
function AppWithDeferredAnalytics() {
  const [analyticsReady, setAnalyticsReady] = React.useState(false)

  React.useEffect(() => {
    // Defer analytics loading until after paint and idle time
    if (posthogEnabled && posthogKey) {
      // Use requestIdleCallback for non-critical initialization
      const loadAnalytics = () => {
        setAnalyticsReady(true)
      }

      if ("requestIdleCallback" in window) {
        requestIdleCallback(loadAnalytics, { timeout: 3000 })
      } else {
        // Fallback: load after 2 seconds
        setTimeout(loadAnalytics, 2000)
      }
    }
  }, [])

  if (analyticsReady) {
    return (
      <React.Suspense fallback={<App />}>
        <DeferredPostHogProvider>
          <App />
        </DeferredPostHogProvider>
      </React.Suspense>
    )
  }

  return <App />
}

const rootEl = document.getElementById("root")
if (!rootEl) {
  throw new Error("Root element #root not found")
}
const root = rootEl

const app = (
  <React.StrictMode>
    <BrowserRouter>
      <AppWithDeferredAnalytics />
    </BrowserRouter>
  </React.StrictMode>
)

function mount() {
  // Production HTML is prerendered into #root. Hydrate it so the first paint
  // keeps that content. Dev and any empty shell still mount with createRoot.
  if (root.hasChildNodes()) {
    ReactDOM.hydrateRoot(root, app)
  } else {
    ReactDOM.createRoot(root).render(app)
  }
}

// Load the chunks this URL renders before hydrating. Otherwise React suspends,
// swaps the prerendered page for an empty fallback, and the footer jumps up.
preloadInitialRoute(window.location.pathname).finally(mount)
