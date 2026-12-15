import { afterEach, describe, expect, it, vi } from "vitest"

const { sendMock } = vi.hoisted(() => ({
  sendMock: vi.fn(async (payload: { to?: string[]; html?: string; text?: string }) => {
    const serialized = JSON.stringify(payload)
    if (serialized.includes("contact@theodorosmentis.com")) {
      throw new Error("refusing to address a real inbox from a test")
    }
    return { data: { id: "email_test" }, error: null }
  }),
}))

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: sendMock }
  },
}))

import { createCsrfToken, csrfSecretMissingInDeployment } from "../contactCsrf"
import {
  checkRateLimit,
  contactEmailSubject,
  recordAttempt,
  renderEnquiryHtml,
  resetContactRateLimit,
} from "./submitHandler"
import handler from "./submitHandler"

describe("contact email subject", () => {
  it("prefixes contract and service enquiries differently", () => {
    expect(
      contactEmailSubject({
        requestType: "engineering-contract",
        subject: "Staff engineer role",
      })
    ).toBe("[Contract] Staff engineer role")
    expect(
      contactEmailSubject({
        requestType: "wordpress-emergency",
        subject: "Checkout is down",
      })
    ).toBe("[Services] Checkout is down")
  })

  it("escapes markup in the message body", () => {
    const html = renderEnquiryHtml({
      name: "Θεόδωρος Μέντης",
      email: "visitor@example.com",
      subject: "JavaScript error",
      message: "Please see <script>alert(1)</script> on the homepage.",
      timestamp: Date.now() - 10_000,
    })
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;")
    expect(html).not.toContain("<script>alert(1)</script>")
  })
})

describe("contact rate limit", () => {
  afterEach(() => {
    resetContactRateLimit()
  })

  it("counts every submission and rejects the sixth on the same fingerprint", () => {
    const fingerprint = "203.0.113.8:test"
    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect(checkRateLimit(fingerprint).allowed).toBe(true)
      recordAttempt(fingerprint, false)
    }
    expect(checkRateLimit(fingerprint).allowed).toBe(false)
  })
})

describe("CSRF secret", () => {
  afterEach(() => {
    delete process.env.VERCEL_ENV
    delete process.env.CSRF_SECRET
  })

  it("fails closed on a production deployment when the secret is unset", async () => {
    delete process.env.CSRF_SECRET
    process.env.VERCEL_ENV = "production"
    expect(csrfSecretMissingInDeployment()).toBe(true)

    const statuses: number[] = []
    await handler(
      { method: "POST", headers: { origin: "https://www.theodorosmentis.com" } },
      {
        status(code: number) {
          statuses.push(code)
          return this
        },
        json() {},
      }
    )
    expect(statuses).toEqual([500])
  })

  it("does not treat a local process as a deployment", () => {
    delete process.env.CSRF_SECRET
    delete process.env.VERCEL_ENV
    expect(csrfSecretMissingInDeployment()).toBe(false)
  })
})

describe("contact handler abuse checks", () => {
  const realTo = process.env.CONTACT_EMAIL

  afterEach(() => {
    resetContactRateLimit()
    vi.unstubAllGlobals()
    process.env.CONTACT_EMAIL = realTo
    delete process.env.CSRF_SECRET
    delete process.env.TURNSTILE_SECRET_KEY
    delete process.env.RESEND_API_KEY
    delete process.env.VERCEL_ENV
  })

  function post(body: Record<string, unknown>, headers: Record<string, string>) {
    const state: { status: number; body: unknown } = { status: 0, body: null }
    const response = {
      status(code: number) {
        state.status = code
        return this
      },
      json(payload: unknown) {
        state.body = payload
      },
    }
    return handler(
      { method: "POST", headers, body },
      response
    ).then(() => state)
  }

  function authedHeaders(ip: string, token?: string) {
    const csrf = token ?? createCsrfToken()
    return {
      headers: {
        origin: "https://www.theodorosmentis.com",
        cookie: `contact_csrf_token=${csrf}`,
        "x-csrf-token": csrf,
        "x-forwarded-for": ip,
        "user-agent": "vitest",
      },
      csrf,
    }
  }

  function enquiry(extra: Record<string, unknown> = {}) {
    return {
      name: "Θεόδωρος Μέντης",
      email: "visitor@example.com",
      subject: "Engineering contract",
      message:
        "I would like to discuss an engineering contract for a product team.",
      requestType: "engineering-contract",
      timestamp: Date.now() - 10_000,
      honeypot: "",
      turnstileToken: "test-token",
      ...extra,
    }
  }

  it("rejects a wrong origin, a bad CSRF token, a honeypot, a fast submit, and a missing Turnstile token", async () => {
    process.env.CSRF_SECRET = "unit-test-csrf-secret"
    process.env.TURNSTILE_SECRET_KEY = "unit-test-turnstile"
    delete process.env.VERCEL_ENV
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      }))
    )

    const wrongOrigin = await post(enquiry(), {
      origin: "https://evil.example",
      "x-forwarded-for": "203.0.113.10",
    })
    expect(wrongOrigin.status).toBe(403)

    const badCsrf = await post(enquiry(), {
      origin: "https://www.theodorosmentis.com",
      cookie: "contact_csrf_token=not-a-token",
      "x-csrf-token": "not-a-token",
      "x-forwarded-for": "203.0.113.11",
    })
    expect(badCsrf.status).toBe(403)

    const honeypot = authedHeaders("203.0.113.12")
    expect(
      (await post(enquiry({ honeypot: "https://spam.example" }), honeypot.headers))
        .status
    ).toBe(400)

    const fast = authedHeaders("203.0.113.13")
    expect(
      (
        await post(
          enquiry({ timestamp: Date.now() }),
          fast.headers
        )
      ).status
    ).toBe(400)

    const turnstile = authedHeaders("203.0.113.14")
    expect((await post(enquiry({ turnstileToken: "" }), turnstile.headers)).status).toBe(
      400
    )
  })

  it("accepts five mocked deliveries and rejects the sixth without emailing a real inbox", async () => {
    process.env.CSRF_SECRET = "unit-test-csrf-secret"
    process.env.TURNSTILE_SECRET_KEY = "unit-test-turnstile"
    process.env.RESEND_API_KEY = "re_test_mock"
    process.env.CONTACT_EMAIL = "inbox@example.com"
    delete process.env.VERCEL_ENV

    sendMock.mockClear()
    const fetchMock = vi.fn(async (url: string) => {
      const target = String(url)
      if (target.includes("api.resend.com")) {
        throw new Error("Resend must stay mocked")
      }
      if (target.includes("challenges.cloudflare.com")) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ success: true }),
        }
      }
      throw new Error(`unexpected fetch ${target}`)
    })
    vi.stubGlobal("fetch", fetchMock)

    const ip = "203.0.113.20"
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const auth = authedHeaders(ip)
      const result = await post(
        { ...enquiry(), csrfToken: auth.csrf },
        auth.headers
      )
      expect(result.status).toBe(200)
    }
    const blocked = authedHeaders(ip)
    const sixth = await post(
      { ...enquiry(), csrfToken: blocked.csrf },
      blocked.headers
    )
    expect(sixth.status).toBe(429)
    expect(sendMock).toHaveBeenCalledTimes(5)
    expect(fetchMock).toHaveBeenCalled()
  })
})
