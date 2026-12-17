import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import Hero from "./Hero"
import { ThemeProvider } from "../../context/ThemeContext"

describe("Hero CTA accessibility", () => {
  it("exposes the primary and secondary CTAs with correct destinations", () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Hero />
        </MemoryRouter>
      </ThemeProvider>
    )

    const requestCta = screen.getByRole("link", {
      name: /discuss an engineering opportunity/i,
    })
    const engineeringCta = screen.getByRole("link", {
      name: /explore my engineering work/i,
    })

    expect(requestCta).toHaveAttribute(
      "href",
      "/contact?type=engineering-contract"
    )
    expect(engineeringCta).toHaveAttribute("href", "/engineering")
    expect(
      screen.getByRole("link", { name: /view portfolio projects/i })
    ).toHaveAttribute("href", "/projects")
    expect(
      screen.getByRole("link", { name: /website and technical support/i })
    ).toHaveAttribute("href", "/services")
    expect(
      screen.getByRole("link", { name: /emergency website help/i })
    ).toHaveAttribute("href", "/services/emergency-website-help")
    expect(screen.getByText(/available for selected contract work/i)).toBeInTheDocument()
    expect(
      screen.getByText(/engineering contracts and employment enquiries are both welcome/i)
    ).toBeInTheDocument()
  })

  it("presents an illustrative engineering profile without monitoring claims", () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Hero />
        </MemoryRouter>
      </ThemeProvider>
    )

    const profile = screen.getByRole("complementary", {
      name: /engineering profile/i,
    })
    expect(profile).toHaveTextContent("ENGINEERING PROFILE")
    expect(profile).toHaveTextContent("Senior Full-Stack Engineer")
    expect(profile).toHaveTextContent("16+ years")
    expect(profile).toHaveTextContent("Reliable software systems")
    expect(profile).toHaveTextContent("Berlin / Remote Europe")
    expect(profile).toHaveTextContent("$ engineering --focus")
    expect(profile).toHaveTextContent("[OK] Application architecture")
    expect(profile).toHaveTextContent("[OK] APIs and integrations")
    expect(profile).toHaveTextContent("[OK] Security and reliability")
    expect(profile).toHaveTextContent("[OK] Performance optimization")
    expect(profile).toHaveTextContent("[OK] SaaS product development")
    expect(profile.textContent ?? "").not.toMatch(/\d+\s*%|uptime|response time/i)
  })

  it("renders a single H1", () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Hero />
        </MemoryRouter>
      </ThemeProvider>
    )

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
  })
})
