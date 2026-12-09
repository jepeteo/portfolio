import { useState } from "react"
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect"

/**
 * True when the primary input is a fine pointer (mouse/trackpad).
 * Use to gate hover-only effects like 3D tilt on desktop.
 */
export function usePointerFine(): boolean {
  const [hasFinePointer, setHasFinePointer] = useState(false)

  useIsomorphicLayoutEffect(() => {
    const mediaQuery = window.matchMedia("(pointer: fine)")
    setHasFinePointer(mediaQuery.matches)

    const handleChange = (event: MediaQueryListEvent) => {
      setHasFinePointer(event.matches)
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  return hasFinePointer
}

export default usePointerFine
