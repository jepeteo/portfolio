import React, { Suspense } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import ErrorBoundary from "./components/system/ErrorBoundary"
import Layout from "./components/layout/Layout"
import HomePage from "./pages/HomePage"
import { ThemeProvider } from "./context/ThemeContext"
import { createLazyComponent } from "./utils/performanceOptimization"
import { preloadedLazy } from "./utils/preloadedLazy"
import { routeLoaders } from "./routeChunks"
import { permanentProjectRedirects } from "./content/caseStudies"

const ToastProvider = preloadedLazy("toast", routeLoaders.toast)

const VercelIntegrations = createLazyComponent(
  () =>
    import("./components/system/VercelIntegrations").then((m) => ({
      default: m.VercelIntegrations,
    })),
  {}
)

const ServicesPage = preloadedLazy("services", routeLoaders.services)
const EmergencyHelpPage = preloadedLazy("emergency", routeLoaders.emergency)
const ServiceLandingPage = preloadedLazy("service", routeLoaders.service)
const ProjectsPage = preloadedLazy("projects", routeLoaders.projects)
const ProjectDetailPage = preloadedLazy("project", routeLoaders.project)
const EngineeringPage = preloadedLazy("engineering", routeLoaders.engineering)
const ExperiencePage = preloadedLazy("experience", routeLoaders.experience)
const CertificationsPage = preloadedLazy(
  "certifications",
  routeLoaders.certifications
)
const AboutPage = preloadedLazy("about", routeLoaders.about)
const ContactPage = preloadedLazy("contact", routeLoaders.contact)
const PrivacyPage = preloadedLazy("privacy", routeLoaders.privacy)
const ImpressumPage = preloadedLazy("impressum", routeLoaders.impressum)
const NotFoundPage = preloadedLazy("notFound", routeLoaders.notFound)

if (process.env.NODE_ENV === "development") {
  import("./utils/schemaTesting")
}

const Page: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense
    fallback={<div className="min-h-[100svh]" aria-hidden="true" />}
  >
    {children}
  </Suspense>
)

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}>
          <ToastProvider position="top-right">
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route
                  path="services"
                  element={
                    <Page>
                      <ServicesPage />
                    </Page>
                  }
                />
                <Route
                  path="services/emergency-website-help"
                  element={
                    <Page>
                      <EmergencyHelpPage />
                    </Page>
                  }
                />
                <Route
                  path="services/:serviceSlug"
                  element={
                    <Page>
                      <ServiceLandingPage />
                    </Page>
                  }
                />
                <Route
                  path="projects"
                  element={
                    <Page>
                      <ProjectsPage />
                    </Page>
                  }
                />
                <Route
                  path="projects/technical-rescue"
                  element={<Navigate to="/services#rescue" replace />}
                />
                {permanentProjectRedirects.map((redirect) => (
                  <Route
                    key={redirect.source}
                    path={redirect.source.slice(1)}
                    element={<Navigate to={redirect.destination} replace />}
                  />
                ))}
                <Route
                  path="projects/:slug"
                  element={
                    <Page>
                      <ProjectDetailPage />
                    </Page>
                  }
                />
                <Route
                  path="engineering"
                  element={
                    <Page>
                      <EngineeringPage />
                    </Page>
                  }
                />
                <Route
                  path="experience"
                  element={
                    <Page>
                      <ExperiencePage />
                    </Page>
                  }
                />
                <Route
                  path="certifications"
                  element={
                    <Page>
                      <CertificationsPage />
                    </Page>
                  }
                />
                <Route
                  path="about"
                  element={
                    <Page>
                      <AboutPage />
                    </Page>
                  }
                />
                <Route
                  path="contact"
                  element={
                    <Page>
                      <ContactPage />
                    </Page>
                  }
                />
                <Route
                  path="privacy"
                  element={
                    <Page>
                      <PrivacyPage />
                    </Page>
                  }
                />
                <Route
                  path="impressum"
                  element={
                    <Page>
                      <ImpressumPage />
                    </Page>
                  }
                />
                <Route
                  path="*"
                  element={
                    <Page>
                      <NotFoundPage />
                    </Page>
                  }
                />
              </Route>
            </Routes>
            <Suspense fallback={null}>
              <VercelIntegrations />
            </Suspense>
          </ToastProvider>
        </Suspense>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App
