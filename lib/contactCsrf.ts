import crypto from "node:crypto"

type HeaderValue = string | string[] | undefined

export type CsrfRequest = {
  headers: Record<string, HeaderValue>
}

const CSRF_COOKIE_NAME = "contact_csrf_token"
const TOKEN_TTL_MS = 30 * 60 * 1000

// Stateless, signed double-submit CSRF tokens.
//
// Serverless functions do not share memory across instances, so an in-memory
// token store is unreliable (the GET that issues a token and the POST that
// verifies it may run on different instances). Instead we issue a token of the
// form `${nonce}.${expiry}.${hmac}` set in an HttpOnly+SameSite=Strict cookie
// and also returned in the response body. Verification recomputes the HMAC and
// checks expiry, then requires the cookie value to match the submitted value
// (double-submit). This is the real CSRF protection: a cross-site attacker can
// neither read the HttpOnly cookie nor forge a matching body token, regardless
// of which instance handles the request. The HMAC + expiry add integrity and a
// lifetime so tokens cannot be replayed indefinitely.
//
// CSRF_SECRET must be set on Vercel. Production and preview fail closed
// instead of signing tokens with a fallback that is present in this file.
export function csrfSecretMissingInDeployment(): boolean {
  if (process.env.CSRF_SECRET) return false
  const vercelEnv = process.env.VERCEL_ENV
  return vercelEnv === "production" || vercelEnv === "preview"
}

function getSecret(): string {
  if (process.env.CSRF_SECRET) return process.env.CSRF_SECRET
  if (csrfSecretMissingInDeployment()) {
    throw new Error("CSRF_SECRET is not set")
  }
  return (
    process.env.PUBLIC_SITE_ORIGIN ||
    "tm-portfolio-contact-csrf-fallback-secret"
  )
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex")
}

export function createCsrfToken(): string {
  const nonce = crypto.randomBytes(16).toString("hex")
  const expiry = Date.now() + TOKEN_TTL_MS
  const payload = `${nonce}.${expiry}`
  return `${payload}.${sign(payload)}`
}

function headerString(value: HeaderValue): string {
  if (typeof value === "string") return value
  if (Array.isArray(value)) {
    return value.find((entry) => typeof entry === "string") ?? ""
  }
  return ""
}

export function requestIsHttps(req: CsrfRequest): boolean {
  const headers = req?.headers
  if (!headers || typeof headers !== "object") return true

  const proto = headerString(headers["x-forwarded-proto"])
  if (proto) {
    return proto.split(",")[0].trim() === "https"
  }

  const host = headerString(headers.host)
  if (
    host.startsWith("localhost:") ||
    host.startsWith("127.0.0.1:") ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.startsWith("[::1]")
  ) {
    return false
  }

  return true
}

export function buildCsrfCookie(token: string, secure: boolean): string {
  const maxAge = TOKEN_TTL_MS / 1000
  const secureFlag = secure ? "; Secure" : ""
  return `${CSRF_COOKIE_NAME}=${token}; Max-Age=${maxAge}; Path=/; HttpOnly${secureFlag}; SameSite=Strict`
}

function extractCookieValue(cookieHeader: string, name: string): string {
  if (!cookieHeader) return ""

  const cookie = cookieHeader
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${name}=`))
  if (!cookie) return ""

  const raw = cookie.split("=").slice(1).join("=")
  try {
    return decodeURIComponent(raw)
  } catch {
    return ""
  }
}

function timingSafeEqualHex(expectedHex: string, providedHex: string): boolean {
  if (!/^[0-9a-f]+$/i.test(providedHex) || expectedHex.length !== providedHex.length) {
    return false
  }
  const expectedBuf = Buffer.from(expectedHex, "hex")
  const providedBuf = Buffer.from(providedHex, "hex")
  if (expectedBuf.length === 0 || expectedBuf.length !== providedBuf.length) {
    return false
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf)
}

function timingSafeEqualText(left: string, right: string): boolean {
  const leftBuf = Buffer.from(left)
  const rightBuf = Buffer.from(right)
  if (leftBuf.length !== rightBuf.length) return false
  return crypto.timingSafeEqual(leftBuf, rightBuf)
}

function isValidSignedToken(token: string): boolean {
  const parts = token.split(".")
  if (parts.length !== 3) return false

  const [nonce, expiryRaw, providedSig] = parts
  const expiry = Number(expiryRaw)
  if (!nonce || !Number.isFinite(expiry) || expiry <= Date.now()) return false

  return timingSafeEqualHex(sign(`${nonce}.${expiry}`), providedSig)
}

export function verifyCsrf(req: CsrfRequest, providedToken: string): boolean {
  try {
    if (typeof providedToken !== "string" || !providedToken || !isValidSignedToken(providedToken)) {
      return false
    }

    const headers = req?.headers
    if (!headers || typeof headers !== "object") return false
    const rawCookie = headers.cookie
    const cookieHeader = Array.isArray(rawCookie)
      ? rawCookie.filter((entry): entry is string => typeof entry === "string").join(";")
      : typeof rawCookie === "string"
        ? rawCookie
        : ""
    const cookieToken = extractCookieValue(cookieHeader, CSRF_COOKIE_NAME)
    if (!cookieToken) return false

    return timingSafeEqualText(cookieToken, providedToken)
  } catch {
    return false
  }
}
