import { StrictMode } from "react"
import { renderToPipeableStream } from "react-dom/server"
import { StaticRouter } from "react-router-dom"
import { Writable } from "node:stream"
import App from "./App"

/**
 * Render one route to HTML for the static build.
 * onAllReady waits for lazy route chunks so the markup matches the
 * hydrated first paint, not a Suspense fallback.
 */
export function render(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let settled = false
    let fatal: unknown = null
    const timeout: { id?: ReturnType<typeof setTimeout> } = {}
    const finish = (handler: () => void) => {
      if (settled) return
      settled = true
      if (timeout.id !== undefined) clearTimeout(timeout.id)
      handler()
    }

    const { pipe, abort } = renderToPipeableStream(
      <StrictMode>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </StrictMode>,
      {
        onAllReady() {
          if (fatal) {
            finish(() => reject(fatal))
            return
          }
          const chunks: Uint8Array[] = []
          const writable = new Writable({
            write(chunk: Uint8Array | string, _encoding: string, callback: () => void) {
              chunks.push(
                typeof chunk === "string" ? new TextEncoder().encode(chunk) : chunk
              )
              callback()
            },
            final(callback: () => void) {
              const total = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0)
              const bytes = new Uint8Array(total)
              let offset = 0
              for (const chunk of chunks) {
                bytes.set(chunk, offset)
                offset += chunk.byteLength
              }
              finish(() => resolve(new TextDecoder().decode(bytes)))
              callback()
            },
          })
          pipe(writable)
        },
        onShellError(error) {
          finish(() => reject(error))
        },
        onError(error) {
          fatal = error
          console.error(error)
        },
      }
    )

    timeout.id = setTimeout(() => {
      abort()
      finish(() => reject(new Error(`SSR timed out for ${url}`)))
    }, 30_000)
  })
}
