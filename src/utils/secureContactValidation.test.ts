import { describe, expect, it } from "vitest"
import {
  validateContactFormSecure,
  validateEmailSecure,
  validateMessageSecure,
  validateNameSecure,
  validateSubjectSecure,
} from "./secureContactValidation"
const realEnquiry = {
  name: "Θεόδωρος Μέντης",
  email: "visitor@example.com",
  subject: "JavaScript error on the product page",
  message:
    "The product description disappears because of a JavaScript error in the subscription plugin.",
  timestamp: Date.now() - 10_000,
}

describe("secure contact validation", () => {
  it("accepts Greek names and rejects digits", () => {
    expect(validateNameSecure("Θεόδωρος Μέντης")).toBe(true)
    expect(validateNameSecure("Δημήτρης")).toBe(true)
    expect(validateNameSecure("Anna-Marie O'Neil")).toBe(true)
    expect(validateNameSecure("Anna 2nd")).toBe(false)
  })

  it("accepts real enquiry words that used to match the keyword list", () => {
    expect(
      validateMessageSecure(
        "The product description disappears because of a JavaScript error in the subscription plugin."
      )
    ).toBe(true)
    expect(validateSubjectSecure("JavaScript error on the product page")).toBe(
      true
    )
    expect(validateEmailSecure("script.owner@example.com")).toBe(true)
  })

  it("accepts markup as message text and escapes it in the email HTML", () => {
    const message = "Please see <script>alert(1)</script> on the homepage."
    expect(validateMessageSecure(message)).toBe(true)

    const result = validateContactFormSecure({
      ...realEnquiry,
      message,
    })
    expect(result.isValid).toBe(true)
  })

  it("still enforces length and email shape", () => {
    expect(validateNameSecure("A")).toBe(false)
    expect(validateMessageSecure("too short")).toBe(false)
    expect(validateEmailSecure("not-an-email")).toBe(false)
    expect(
      validateContactFormSecure(realEnquiry).errors.name
    ).toBeUndefined()
  })
})
