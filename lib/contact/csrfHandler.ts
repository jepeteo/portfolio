import {
  buildCsrfCookie,
  createCsrfToken,
  requestIsHttps,
} from "../contactCsrf"

type VercelRequest = {
  method?: string
  headers?: Record<string, string | string[] | undefined>
}

type VercelResponse = {
  status: (statusCode: number) => VercelResponse
  json: (body: unknown) => void
  setHeader: (name: string, value: string | string[]) => void
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" })
    return
  }

  let token: string
  try {
    token = createCsrfToken()
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "CSRF_SECRET is not set"
    )
    res.status(500).json({ error: "Contact form is unavailable" })
    return
  }

  res.setHeader("Cache-Control", "no-store")
  res.setHeader(
    "Set-Cookie",
    buildCsrfCookie(token, requestIsHttps({ headers: req.headers ?? {} }))
  )
  res.status(200).json({ csrfToken: token })
}
