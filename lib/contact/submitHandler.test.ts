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
    delete process.env.VERCEL_URL
    delete process.env.VERCEL_BRANCH_URL
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL
    delete process.env.PUBLIC_SITE_ORIGIN
  })

  function post(body: unknown, headers: Record<string, string> = {}) {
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

  it("returns 400 for malformed bodies and does not throw on malformed cookies", async () => {
    process.env.CSRF_SECRET = "unit-test-csrf-secret"
    delete process.env.VERCEL_ENV

    const samples: unknown[] = [
      null,
      ["nope"],
      "not-json",
      4,
      true,
      { name: 12, email: "visitor@example.com" },
      { ...enquiry(), timestamp: "yesterday" },
    ]
    for (const [index, body] of samples.entries()) {
      const auth = authedHeaders(`203.0.113.${60 + index}`)
      const result = await post(body, auth.headers)
      expect(result.status, JSON.stringify(body)).toBe(400)
      expect(result.body).toEqual({ error: "Invalid request" })
    }

    const token = createCsrfToken()
    const weirdCookie = `é${token.slice(1)}`
    expect(weirdCookie.length).toBe(token.length)
    expect(Buffer.from(weirdCookie).length).not.toBe(Buffer.from(token).length)

    const malformedCookie = await post(enquiry(), {
      origin: "https://www.theodorosmentis.com",
      cookie: "contact_csrf_token=%",
      "x-csrf-token": token,
      "x-forwarded-for": "203.0.113.70",
      "user-agent": "vitest",
    })
    expect(malformedCookie.status).toBe(403)
    expect(malformedCookie.body).toEqual({ error: "CSRF validation failed" })

    const differentBytes = await post(enquiry(), {
      origin: "https://www.theodorosmentis.com",
      cookie: `contact_csrf_token=${encodeURIComponent(weirdCookie)}`,
      "x-csrf-token": token,
      "x-forwarded-for": "203.0.113.71",
      "user-agent": "vitest",
    })
    expect(differentBytes.status).toBe(403)
    expect(differentBytes.body).toEqual({ error: "CSRF validation failed" })

    const statuses: number[] = []
    await expect(
      handler({ method: "POST", body: enquiry() }, {
        status(code: number) {
          statuses.push(code)
          return this
        },
        json() {},
      })
    ).resolves.toBeUndefined()
    expect(statuses).toEqual([403])
  })

  it("allows loopback origins only outside production and preview", async () => {
    process.env.CSRF_SECRET = "unit-test-csrf-secret"
    delete process.env.VERCEL_ENV

    const local = await post(enquiry(), {
      origin: "http://localhost:5173",
      "x-forwarded-for": "203.0.113.80",
      "user-agent": "vitest",
    })
    expect(local.body).toEqual({ error: "CSRF validation failed" })

    const loopback = await post(enquiry(), {
      origin: "http://127.0.0.1:4173",
      "x-forwarded-for": "203.0.113.81",
      "user-agent": "vitest",
    })
    expect(loopback.body).toEqual({ error: "CSRF validation failed" })

    const ipv6 = await post(enquiry(), {
      origin: "http://[::1]:5173",
      "x-forwarded-for": "203.0.113.86",
      "user-agent": "vitest",
    })
    expect(ipv6.body).toEqual({ error: "CSRF validation failed" })

    process.env.VERCEL_ENV = "production"
    const blockedLocal = await post(enquiry(), {
      origin: "http://localhost:5173",
      "x-forwarded-for": "203.0.113.82",
      "user-agent": "vitest",
    })
    expect(blockedLocal.body).toEqual({ error: "Invalid origin" })

    process.env.PUBLIC_SITE_ORIGIN = "https://evil.example"
    const configured = await post(enquiry(), {
      origin: "https://evil.example",
      "x-forwarded-for": "203.0.113.83",
      "user-agent": "vitest",
    })
    expect(configured.body).toEqual({ error: "Invalid origin" })

    const canonical = await post(enquiry(), {
      origin: "https://theodorosmentis.com",
      "x-forwarded-for": "203.0.113.84",
      "user-agent": "vitest",
    })
    expect(canonical.body).toEqual({ error: "CSRF validation failed" })

    const lookalike = await post(enquiry(), {
      origin: "http://localhost.evil.com",
      "x-forwarded-for": "203.0.113.85",
      "user-agent": "vitest",
    })
    expect(lookalike.body).toEqual({ error: "Invalid origin" })
  })

  it("allows only this deployment's preview origin", async () => {
    process.env.CSRF_SECRET = "unit-test-csrf-secret"
    process.env.VERCEL_ENV = "preview"
    process.env.VERCEL_URL = "portfolio-git-security-jepeteo.vercel.app"
    process.env.VERCEL_BRANCH_URL = "portfolio-git-security-jepeteo.vercel.app"

    const preview = await post(enquiry(), {
      origin: "https://portfolio-git-security-jepeteo.vercel.app",
      "x-forwarded-for": "203.0.113.90",
      "user-agent": "vitest",
    })
    expect(preview.body).toEqual({ error: "CSRF validation failed" })

    const otherProject = await post(enquiry(), {
      origin: "https://evil.vercel.app",
      "x-forwarded-for": "203.0.113.91",
      "user-agent": "vitest",
    })
    expect(otherProject.body).toEqual({ error: "Invalid origin" })

    const localhost = await post(enquiry(), {
      origin: "http://localhost:3000",
      "x-forwarded-for": "203.0.113.92",
      "user-agent": "vitest",
    })
    expect(localhost.body).toEqual({ error: "Invalid origin" })
  })

  it("counts failed attempts and stops before Turnstile once the window is full", async () => {
    process.env.CSRF_SECRET = "unit-test-csrf-secret"
    process.env.TURNSTILE_SECRET_KEY = "unit-test-turnstile"
    delete process.env.VERCEL_ENV
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    }))
    vi.stubGlobal("fetch", fetchMock)

    const ip = "203.0.113.42"
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const result = await post(enquiry(), {
        origin: "https://evil.example",
        "x-forwarded-for": ip,
        "user-agent": "vitest",
      })
      expect(result.status).toBe(403)
    }

    const auth = authedHeaders(ip)
    const blocked = await post(
      { ...enquiry(), csrfToken: auth.csrf },
      auth.headers
    )
    expect(blocked.status).toBe(429)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("reserves the rate-limit slot before concurrent Turnstile calls", async () => {
    process.env.CSRF_SECRET = "unit-test-csrf-secret"
    process.env.TURNSTILE_SECRET_KEY = "unit-test-turnstile"
    process.env.RESEND_API_KEY = "re_test_mock"
    process.env.CONTACT_EMAIL = "inbox@example.com"
    delete process.env.VERCEL_ENV
    sendMock.mockClear()

    let release: (() => void) | undefined
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const fetchMock = vi.fn(async () => {
      await gate
      return {
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      }
    })
    vi.stubGlobal("fetch", fetchMock)

    const ip = "203.0.113.40"
    const requests = Array.from({ length: 6 }, () => {
      const auth = authedHeaders(ip)
      return post({ ...enquiry(), csrfToken: auth.csrf }, auth.headers)
    })

    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(5)
    })
    release?.()

    const results = await Promise.all(requests)
    const statuses = results.map((result) => result.status)
    expect(statuses.filter((status) => status === 200)).toHaveLength(5)
    expect(statuses.filter((status) => status === 429)).toHaveLength(1)
    expect(sendMock).toHaveBeenCalledTimes(5)
  })

  it("blocks the next request after a honeypot hit without another Turnstile call", async () => {
    process.env.CSRF_SECRET = "unit-test-csrf-secret"
    process.env.TURNSTILE_SECRET_KEY = "unit-test-turnstile"
    delete process.env.VERCEL_ENV
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    }))
    vi.stubGlobal("fetch", fetchMock)

    const ip = "203.0.113.77"
    const first = authedHeaders(ip)
    expect(
      (await post(enquiry({ honeypot: "https://spam.example" }), first.headers)).status
    ).toBe(400)
    const second = authedHeaders(ip)
    expect(
      (await post({ ...enquiry(), csrfToken: second.csrf }, second.headers)).status
    ).toBe(429)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it("accepts a JSON string body and does not log enquiry content when mail is rejected", async () => {
    process.env.CSRF_SECRET = "unit-test-csrf-secret"
    process.env.TURNSTILE_SECRET_KEY = "unit-test-turnstile"
    process.env.RESEND_API_KEY = "re_test_mock"
    process.env.CONTACT_EMAIL = "inbox@example.com"
    delete process.env.VERCEL_ENV
    sendMock.mockClear()
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      }))
    )
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    sendMock.mockResolvedValueOnce({
      data: null,
      error: {
        message:
          "Rejected visitor@example.com: I would like to discuss an engineering contract",
        statusCode: 422,
      },
    })

    const auth = authedHeaders("203.0.113.41")
    const result = await post(
      JSON.stringify({ ...enquiry(), csrfToken: auth.csrf }),
      auth.headers
    )
    expect(result.status).toBe(502)
    const logged = errorSpy.mock.calls.flat().join(" ")
    expect(logged).not.toContain("visitor@example.com")
    expect(logged).not.toContain("engineering contract")
    expect(logged).not.toContain("re_test_mock")
    errorSpy.mockRestore()
  })
})
