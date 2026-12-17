import { fireEvent, render, screen, within } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { afterEach, describe, expect, it, vi } from "vitest"
import Nav from "./Nav"
import { ThemeProvider } from "../../context/ThemeContext"
import { navLinks } from "../../config/navigation"

describe("Nav", () => {
  it("renders core navigation as real links in the confirmed order", () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <Nav />
        </ThemeProvider>
      </MemoryRouter>
    )

    for (const link of navLinks) {
      expect(
        screen.getByRole("link", { name: link.ariaLabel })
      ).toHaveAttribute("href", link.href)
    }

    expect(
      screen.getByRole("link", { name: /navigate to engineering page/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: /navigate to certifications page/i })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: /navigate to skills section/i })
    ).not.toBeInTheDocument()
  })

  describe("mobile dialog", () => {
    let root: HTMLDivElement

    afterEach(() => {
      root?.remove()
      document.body.style.overflow = ""
      document.documentElement.style.overflow = ""
    })

    function renderNav() {
      root = document.createElement("div")
      root.id = "root"
      document.body.appendChild(root)
      return render(
        <MemoryRouter>
          <ThemeProvider>
            <Nav />
          </ThemeProvider>
        </MemoryRouter>,
        { container: root }
      )
    }

    it("traps focus, ignores vibration, and restores the trigger and scroll lock", () => {
      const vibrate = vi.fn()
      Object.defineProperty(navigator, "vibrate", {
        configurable: true,
        value: vibrate,
      })

      renderNav()
      const openButton = screen.getByRole("button", { name: "Open navigation menu" })
      openButton.focus()
      fireEvent.click(openButton)

      const dialog = screen.getByRole("dialog", { name: "Menu" })
      const closeButton = within(dialog).getByRole("button", {
        name: "Close navigation menu",
      })
      expect(closeButton).toHaveFocus()
      expect(root).toHaveAttribute("inert")
      expect(document.body.style.overflow).toBe("hidden")
      expect(vibrate).not.toHaveBeenCalled()

      const links = within(dialog).getAllByRole("link")
      links[links.length - 1].focus()
      fireEvent.keyDown(document, { key: "Tab" })
      expect(closeButton).toHaveFocus()

      fireEvent.keyDown(document, { key: "Tab", shiftKey: true })
      expect(links[links.length - 1]).toHaveFocus()

      fireEvent.keyDown(document, { key: "Escape" })
      const reopened = screen.getByRole("button", { name: "Open navigation menu" })
      expect(reopened).toHaveFocus()
      expect(root).not.toHaveAttribute("inert")
      expect(document.body.style.overflow).toBe("")
      expect(document.documentElement.style.overflow).toBe("")
      expect(vibrate).not.toHaveBeenCalled()
    })
  })
})
