import React from "react"

// Route components do not share one props type. The cache stores the component.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = React.ComponentType<any>

export type LazyLoader = () => Promise<{ default: AnyComponent }>

const resolved = new Map<string, AnyComponent>()
const pending = new Map<string, Promise<unknown>>()

/**
 * Start a route chunk and remember the component so the first render can
 * use it synchronously. React.lazy always suspends for at least one tick,
 * and that tick replaces prerendered markup with the Suspense fallback.
 */
export function preloadComponent(key: string, loader: LazyLoader) {
  const existing = pending.get(key)
  if (existing) return existing

  const promise = loader()
    .then((mod) => {
      resolved.set(key, mod.default)
      return mod
    })
    .catch((error) => {
      pending.delete(key)
      throw error
    })
  pending.set(key, promise)
  return promise
}

export function preloadedLazy<P extends object>(
  key: string,
  loader: () => Promise<{ default: React.ComponentType<P> }>
): React.ComponentType<P> {
  const Component = (props: P) => {
    const Ready = resolved.get(key) as React.FC<P> | undefined
    if (!Ready) throw preloadComponent(key, loader as LazyLoader)
    return React.createElement(Ready as React.FC<object>, props as object)
  }
  Component.displayName = `Preloaded(${key})`
  return Component
}
