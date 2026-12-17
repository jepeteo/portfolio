import * as React from "react"
import * as ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "./App.tsx"
import { preloadInitialRoute } from "./routeChunks"
import "/src/index.css"

const rootEl = document.getElementById("root")
if (!rootEl) {
  throw new Error("Root element #root not found")
}
const root = rootEl

const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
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
