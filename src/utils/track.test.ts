import { beforeEach, describe, expect, it, vi } from "vitest"

const vercelTrack = vi.fn()

vi.mock("@vercel/analytics", () => ({
  track: (...args: unknown[]) => vercelTrack(...args),
}))

import { MAX_EVENT_PROPERTIES, sanitizeEventProperties, track } from "./track"

describe("Vercel conversion events", () => {
  beforeEach(() => {
    vercelTrack.mockReset()
  })

  it("forwards an allowlisted event with at most two properties", () => {
    track("cta_click", {
      brand: "theodorosmentis",
      offer: "engineering-contract",
      cta_location: "home-hero",
      destination: "/contact",
      page_path: "/contact",
    })

    expect(vercelTrack).toHaveBeenCalledTimes(1)
    const [name, properties] = vercelTrack.mock.calls[0]
    expect(name).toBe("cta_click")
    expect(Object.keys(properties as object)).toHaveLength(MAX_EVENT_PROPERTIES)
    expect(properties).toEqual({
      offer: "engineering-contract",
      cta_location: "home-hero",
    })
  })

  it("keeps the error type and offer for a failed form", () => {
    track("lead_form_error", {
      brand: "theodorosmentis",
      form_id: "contact",
      error_type: "turnstile",
      offer: "website-help",
    })

    expect(vercelTrack).toHaveBeenCalledWith("lead_form_error", {
      error_type: "turnstile",
      offer: "website-help",
    })
  })

  it("drops personal data, form content, and query strings", () => {
    const properties = sanitizeEventProperties({
      email: "ada@example.com",
      name: "Ada Lovelace",
      message: "The checkout broke",
      subject: "Help",
      query: "email=secret@example.com",
      offer: "engineering-contract",
      destination: "/contact?type=engineering-contract&email=secret@example.com",
      page_path: "/contact?email=secret@example.com#form",
      cta_location: "contact-form",
    })

    expect(properties).toEqual({
      offer: "engineering-contract",
      cta_location: "contact-form",
    })
    expect(JSON.stringify(properties)).not.toMatch(/ada@|lovelace|checkout|\?/i)
  })

  it("strips a destination to its path and drops any value that contains an email", () => {
    expect(
      sanitizeEventProperties({
        destination: "https://example.com/work?utm=hero",
      })
    ).toEqual({ destination: "/work" })

    expect(
      sanitizeEventProperties({
        destination: "https://example.com/work?email=secret@example.com",
      })
    ).toEqual({})
  })

  it("does not forward an unknown event", () => {
    track("pageview", { offer: "engineering-contract" })
    expect(vercelTrack).not.toHaveBeenCalled()
  })

  it("swallows analytics failures", () => {
    vercelTrack.mockImplementation(() => {
      throw new Error("analytics unavailable")
    })

    expect(() =>
      track("generate_lead", { offer: "unspecified", form_id: "contact" })
    ).not.toThrow()
  })
})
