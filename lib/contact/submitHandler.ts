import crypto from "node:crypto"
import { Resend } from "resend"
import { csrfSecretMissingInDeployment, verifyCsrf } from "../contactCsrf"
import { verifyTurnstileToken } from "../turnstile"
import {
  detectBot,
  sanitizeContactFormData,
  validateContactFormSecure,
  type SecureContactFormData,
} from "../../src/utils/secureContactValidation"

type VercelRequest = {
  method?: string
  headers?: Record<string, string | string[] | undefined>
  body?: unknown
  socket?: { remoteAddress?: string }
}

type VercelResponse = {
  status: (statusCode: number) => VercelResponse
  json: (body: unknown) => void
}

type ContactPayload = {
  name: string
  email: string
  subject: string
  message: string
  requestType: string
  urgency: string
  budget: string
  websiteUrl: string
  honeypot: string
  timestamp: number
  csrfToken: string
  turnstileToken: string
  sourcePage: string
}

type RateLimitEntry = {
  attempts: number
  windowStart: number
  blockedUntil?: number
}

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_BLOCK_MS = 30 * 60 * 1000

// In-memory rate limit for one warm serverless instance. The Map is not shared
// across instances or cold starts, so it is not a global quota and it resets
// when the isolate dies. It still stops a burst that sticks to one instance,
// and the handler consumes a slot before Turnstile or Resend so those calls
// are not spent on a request that is already over the limit. Do not replace
// this with Redis or another datastore without an explicit infrastructure decision.
const rateLimitStore = new Map<string, RateLimitEntry>()

function getHeader(req: VercelRequest, key: string): string {
  const headers = req.headers
  if (!headers || typeof headers !== "object") return ""
  const raw = headers[key] ?? headers[key.toLowerCase()]
  if (typeof raw === "string") return raw
  if (Array.isArray(raw)) return typeof raw[0] === "string" ? raw[0] : ""
  return ""
}

function getClientIp(req: VercelRequest): string {
  const forwardedFor = getHeader(req, "x-forwarded-for")
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim()
  }
  const realIp = getHeader(req, "x-real-ip")
  return realIp || req.socket?.remoteAddress || "unknown"
}

function getRequestFingerprint(req: VercelRequest): string {
  const ip = getClientIp(req)
  const userAgent = getHeader(req, "user-agent") || "unknown"
  return `${ip}:${userAgent}`
}

function cleanupRateLimits() {
  const now = Date.now()
  for (const [key, value] of rateLimitStore.entries()) {
    if (value.blockedUntil && value.blockedUntil <= now) {
      rateLimitStore.delete(key)
      continue
    }
    if (!value.blockedUntil && now - value.windowStart > RATE_LIMIT_WINDOW_MS) {
      rateLimitStore.delete(key)
    }
  }
}

export function resetContactRateLimit(): void {
  rateLimitStore.clear()
}

export function checkRateLimit(fingerprint: string): { allowed: boolean; retryAfterSec: number } {
  cleanupRateLimits()
  const now = Date.now()
  const current = rateLimitStore.get(fingerprint)

  if (!current) {
    return { allowed: true, retryAfterSec: 0 }
  }

  if (current.blockedUntil && current.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((current.blockedUntil - now) / 1000),
    }
  }

  if (now - current.windowStart > RATE_LIMIT_WINDOW_MS) {
    return { allowed: true, retryAfterSec: 0 }
  }

  return {
    allowed: current.attempts < RATE_LIMIT_MAX,
    retryAfterSec: Math.ceil((current.windowStart + RATE_LIMIT_WINDOW_MS - now) / 1000),
  }
}

export function recordAttempt(fingerprint: string, shouldBlock = false) {
  const now = Date.now()
  const existing = rateLimitStore.get(fingerprint)

  if (!existing || now - existing.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(fingerprint, {
      attempts: 1,
      windowStart: now,
      blockedUntil: shouldBlock ? now + RATE_LIMIT_BLOCK_MS : undefined,
    })
    return
  }

  const attempts = existing.attempts + 1
  rateLimitStore.set(fingerprint, {
    attempts,
    windowStart: existing.windowStart,
    blockedUntil:
      shouldBlock || attempts >= RATE_LIMIT_MAX ? now + RATE_LIMIT_BLOCK_MS : undefined,
  })
}

function blockContactFingerprint(fingerprint: string) {
  const now = Date.now()
  const existing = rateLimitStore.get(fingerprint)
  const inWindow =
    existing !== undefined && now - existing.windowStart <= RATE_LIMIT_WINDOW_MS
  rateLimitStore.set(fingerprint, {
    attempts: Math.max(existing?.attempts ?? 1, 1),
    windowStart: inWindow && existing ? existing.windowStart : now,
    blockedUntil: now + RATE_LIMIT_BLOCK_MS,
  })
}

const CANONICAL_ORIGINS = new Set([
  "https://www.theodorosmentis.com",
  "https://theodorosmentis.com",
])

const DEFAULT_FROM = "Theodoros Mentis <notifications@theodorosmentis.com>"
const DEFAULT_TO = "contact@theodorosmentis.com"

const CONTACT_STRING_FIELDS = [
  "name",
  "email",
  "subject",
  "message",
  "requestType",
  "urgency",
  "budget",
  "websiteUrl",
  "honeypot",
  "csrfToken",
  "turnstileToken",
  "sourcePage",
] as const

// Production origins are the two public hosts. A preview or deployment URL is
// allowed only when it exactly matches this deployment's Vercel host
// (VERCEL_URL, VERCEL_BRANCH_URL, or VERCEL_PROJECT_PRODUCTION_URL).
// PUBLIC_SITE_ORIGIN is not an allow-list: a mis-set value must not admit an
// arbitrary site. Loopback HTTP is accepted only when VERCEL_ENV is neither
// production nor preview.
function isLocalDevelopment(): boolean {
  const vercelEnv = process.env.VERCEL_ENV
  return vercelEnv !== "production" && vercelEnv !== "preview"
}

function deploymentOrigin(host: string | undefined): string | null {
  if (!host) return null
  const normalized = host
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .toLowerCase()
  if (!/^[a-z0-9.-]+(?::\d+)?$/.test(normalized)) return null
  return `https://${normalized}`
}

function isAllowedOrigin(origin: string): boolean {
  if (typeof origin !== "string" || origin.length === 0 || origin.length > 256) {
    return false
  }

  let url: URL
  try {
    url = new URL(origin)
  } catch {
    return false
  }
  if (url.origin !== origin || url.username || url.password) return false
  if (CANONICAL_ORIGINS.has(url.origin)) return true

  const deploymentHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
  if (
    url.protocol === "https:" &&
    deploymentHosts.some((host) => deploymentOrigin(host) === url.origin)
  ) {
    return true
  }

  if (!isLocalDevelopment() || url.protocol !== "http:") return false
  return (
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "[::1]"
  )
}

function decodeRequestBody(body: unknown): { ok: true; value: unknown } | { ok: false } {
  if (typeof body !== "string") return { ok: true, value: body }
  if (!body.trim()) return { ok: false }
  try {
    return { ok: true, value: JSON.parse(body) as unknown }
  } catch {
    return { ok: false }
  }
}

function optionalString(value: unknown): string | null | undefined {
  if (value == null) return undefined
  if (typeof value !== "string") return null
  return value
}

function parseContactPayload(body: unknown): ContactPayload | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null
  if (Buffer.isBuffer(body)) return null

  const record = body as Record<string, unknown>
  const strings: Partial<Record<(typeof CONTACT_STRING_FIELDS)[number], string>> = {}
  for (const key of CONTACT_STRING_FIELDS) {
    const value = optionalString(record[key])
    if (value === null) return null
    if (value !== undefined) strings[key] = value
  }

  if ("timestamp" in record && record.timestamp != null) {
    if (typeof record.timestamp !== "number" || !Number.isFinite(record.timestamp)) {
      return null
    }
  }

  return {
    name: strings.name ?? "",
    email: strings.email ?? "",
    subject: strings.subject ?? "",
    message: strings.message ?? "",
    requestType: strings.requestType ?? "",
    urgency: strings.urgency ?? "",
    budget: strings.budget ?? "",
    websiteUrl: strings.websiteUrl ?? "",
    honeypot: strings.honeypot ?? "",
    timestamp: typeof record.timestamp === "number" ? record.timestamp : 0,
    csrfToken: strings.csrfToken ?? "",
    turnstileToken: strings.turnstileToken ?? "",
    sourcePage: strings.sourcePage ?? "",
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

type DetailRow = {
  label: string
  text: string
  href?: string
}

function present(value: string | undefined): string {
  return value?.trim() ?? ""
}

function formatSubmittedAt(date: Date): string {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date)
  return `${formatted} Europe/Berlin`
}

function websiteHref(value: string): string | undefined {
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`
  try {
    const url = new URL(withProtocol)
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined
    return url.href
  } catch {
    return undefined
  }
}

function contactDetailRows(data: SecureContactFormData, submittedAt: string): DetailRow[] {
  const rows: DetailRow[] = [
    { label: "Name", text: data.name },
    { label: "Email", text: data.email, href: `mailto:${data.email}` },
  ]

  const requestType = present(data.requestType)
  const urgency = present(data.urgency)
  const budget = present(data.budget)
  const website = present(data.websiteUrl)
  const sourcePage = present(data.sourcePage)

  if (requestType) rows.push({ label: "Request type", text: requestType })
  if (urgency) rows.push({ label: "Urgency", text: urgency })
  if (budget) rows.push({ label: "Budget", text: budget })
  if (website) rows.push({ label: "Website", text: website, href: websiteHref(website) })
  if (sourcePage) rows.push({ label: "Source page", text: sourcePage })
  rows.push({ label: "Submitted", text: submittedAt })

  return rows
}

function renderContactText(data: SecureContactFormData, rows: DetailRow[]): string {
  const details = rows.map((row) => `${row.label}: ${row.text}`).join("\n")
  return [
    "New enquiry",
    "Theodoros Mentis",
    "",
    data.subject,
    "",
    data.message,
    "",
    details,
    "",
    "Reply to this email to reach the visitor.",
  ].join("\n")
}

function renderDetailValue(row: DetailRow): string {
  const text = escapeHtml(row.text)
  if (!row.href) return text
  return `<a href="${escapeHtml(row.href)}" style="color:#0369a1;text-decoration:underline;">${text}</a>`
}

export function contactEmailSubject(data: {
  requestType?: string
  subject: string
}): string {
  const prefix =
    data.requestType === "engineering-contract" ? "[Contract]" : "[Services]"
  const subject = data.subject.trim() || "Website enquiry"
  return `${prefix} ${subject}`
}

export function renderEnquiryHtml(data: SecureContactFormData): string {
  return renderContactHtml(
    data,
    contactDetailRows(data, "01 Jan 2026, 12:00 Europe/Berlin")
  )
}

function renderContactHtml(data: SecureContactFormData, rows: DetailRow[]): string {
  const message = escapeHtml(data.message).replace(/\r\n|\n|\r/g, "<br />")
  const detailRows = rows
    .map(
      (row) => `<tr>
        <td style="padding:8px 16px 8px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.4;color:#64748b;vertical-align:top;width:120px;">${escapeHtml(row.label)}</td>
        <td style="padding:8px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.4;color:#0f172a;vertical-align:top;">${renderDetailValue(row)}</td>
      </tr>`
    )
    .join("")

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f4f6f8;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f8;">
      <tr>
        <td align="center" style="padding:24px 12px;">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#ffffff;border-radius:4px;">
            <tr>
              <td style="background:#0369a1;padding:16px 24px;border-radius:4px 4px 0 0;">
                <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#e0f2fe;">New enquiry</p>
                <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.3;font-weight:bold;color:#ffffff;">Theodoros Mentis</p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;">
                <h1 style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:20px;line-height:1.3;font-weight:bold;color:#0f172a;">${escapeHtml(data.subject)}</h1>
                <div style="margin:0 0 24px;padding:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:4px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#0f172a;">${message}</div>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${detailRows}</table>
                <p style="margin:24px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.4;color:#64748b;">Reply to this email to reach the visitor.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

async function sendViaResend(data: SecureContactFormData, csrfToken: string) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM || DEFAULT_FROM
  const toEmail = process.env.CONTACT_EMAIL || DEFAULT_TO

  if (!apiKey) {
    console.error("Contact email is not configured: RESEND_API_KEY is missing")
    throw new Error("Email provider is not configured")
  }

  const submittedAt = formatSubmittedAt(new Date())
  const rows = contactDetailRows(data, submittedAt)
  const text = renderContactText(data, rows)
  const html = renderContactHtml(data, rows)
  const idempotencyKey = `contact-form/${crypto.createHash("sha256").update(csrfToken).digest("hex")}`

  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send(
    {
      from,
      to: [toEmail],
      replyTo: data.email,
      subject: contactEmailSubject(data),
      text,
      html,
    },
    { idempotencyKey }
  )

  if (error) {
    const statusCode =
      typeof error === "object" && error && "statusCode" in error
        ? error.statusCode
        : undefined
    console.error(
      "Contact email was rejected",
      typeof statusCode === "number" ? statusCode : ""
    )
    throw new Error("Email provider rejected the request")
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" })
    return
  }

  if (csrfSecretMissingInDeployment()) {
    console.error("CSRF_SECRET is not set")
    res.status(500).json({ error: "Contact form is unavailable" })
    return
  }

  const fingerprint = getRequestFingerprint(req)
  const rateLimit = checkRateLimit(fingerprint)
  if (!rateLimit.allowed) {
    res.status(429).json({
      error: "Too many submissions. Please try again later.",
      retryAfterSeconds: rateLimit.retryAfterSec,
    })
    return
  }

  // Count successful and unsuccessful attempts before any provider call.
  // The update is synchronous, so concurrent requests on this instance see
  // the reserved slot before Turnstile or Resend run.
  recordAttempt(fingerprint, false)

  const origin = getHeader(req, "origin")
  if (!isAllowedOrigin(origin)) {
    res.status(403).json({ error: "Invalid origin" })
    return
  }

  const decoded = decodeRequestBody(req.body)
  if (!decoded.ok) {
    res.status(400).json({ error: "Invalid request" })
    return
  }

  const payload = parseContactPayload(decoded.value)
  if (!payload) {
    res.status(400).json({ error: "Invalid request" })
    return
  }

  const csrfToken = payload.csrfToken || getHeader(req, "x-csrf-token")
  if (!verifyCsrf({ headers: req.headers ?? {} }, csrfToken)) {
    res.status(403).json({ error: "CSRF validation failed" })
    return
  }

  const turnstileOk = await verifyTurnstileToken(
    payload.turnstileToken,
    getClientIp(req)
  )
  if (!turnstileOk) {
    res.status(400).json({
      error: "Security check failed. Please try again.",
    })
    return
  }

  const secureData: SecureContactFormData = {
    name: payload.name,
    email: payload.email,
    subject: payload.subject,
    message: payload.message,
    requestType: payload.requestType,
    urgency: payload.urgency,
    budget: payload.budget,
    websiteUrl: payload.websiteUrl,
    honeypot: payload.honeypot,
    timestamp: payload.timestamp,
    sourcePage: payload.sourcePage,
  }

  if (detectBot(secureData)) {
    blockContactFingerprint(fingerprint)
    res.status(400).json({ error: "Bot-like submission detected" })
    return
  }

  const validation = validateContactFormSecure(secureData)
  if (!validation.isValid) {
    res.status(400).json({
      error: "Validation failed",
      fields: validation.errors,
    })
    return
  }

  const sanitized = sanitizeContactFormData(secureData)

  try {
    await sendViaResend(sanitized, csrfToken)
    res.status(200).json({ success: true })
  } catch {
    console.error("Contact email failed")
    res.status(502).json({ error: "Email provider rejected the request" })
  }
}
