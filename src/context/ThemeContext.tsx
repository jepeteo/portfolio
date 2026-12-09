import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react"
import { useIsomorphicLayoutEffect } from "../hooks/useIsomorphicLayoutEffect"

type Theme = "light" | "dark"

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
  isDark: boolean
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

interface ThemeProviderProps {
  children: ReactNode
}

const applyDocumentTheme = (next: Theme) => {
  document.documentElement.classList.toggle("dark", next === "dark")
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // First render is always dark so the prerendered HTML matches hydration.
  // A saved preference is applied in layout, before the browser paints.
  const [theme, setTheme] = useState<Theme>("dark")

  useIsomorphicLayoutEffect(() => {
    let next: Theme = "dark"
    try {
      const savedTheme = localStorage.getItem("theme")
      if (savedTheme === "light" || savedTheme === "dark") {
        next = savedTheme
      } else {
        localStorage.setItem("theme", "dark")
      }
    } catch {
      // Storage can be blocked. Keep the default theme.
    }
    applyDocumentTheme(next)
    setTheme(next)
  }, [])

  useIsomorphicLayoutEffect(() => {
    applyDocumentTheme(theme)
  }, [theme])

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")

    const handleChange = (e: MediaQueryListEvent) => {
      let savedTheme: string | null = null
      try {
        savedTheme = localStorage.getItem("theme")
      } catch {
        savedTheme = "dark"
      }
      if (!savedTheme) {
        const next = e.matches ? "dark" : "light"
        applyDocumentTheme(next)
        setTheme(next)
      }
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  const toggleTheme = () => {
    setTheme((prevTheme) => {
      const next = prevTheme === "light" ? "dark" : "light"
      try {
        localStorage.setItem("theme", next)
      } catch {
        // Ignore storage failures. The in-memory theme still updates.
      }
      applyDocumentTheme(next)
      return next
    })
  }

  const value: ThemeContextType = {
    theme,
    toggleTheme,
    isDark: theme === "dark",
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

export default ThemeProvider
