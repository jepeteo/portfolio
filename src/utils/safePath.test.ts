import { describe, expect, it } from "vitest"
import { pathOnly } from "./safePath"

describe("pathOnly", () => {
  it("drops query strings, hashes, and email-bearing URLs", () => {
    expect(pathOnly("/contact?type=engineering-contract&email=a@b.com")).toBe(
      "/contact"
    )
    expect(pathOnly("https://mtxstudio.com/pricing?ref=tm#top")).toBe(
      "/pricing"
    )
    expect(pathOnly("/services")).toBe("/services")
  })
})
