import { useEffect, useLayoutEffect } from "react"

/**
 * useLayoutEffect in the browser (before paint) and useEffect during SSR,
 * where useLayoutEffect warns and does not run.
 */
export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect
