import { TECHVERSE_URL } from "../config/publicClaims.js"

export type ServiceBrandLink = {
  brand: "mtx" | "jepeteo" | "techverse"
  audience: string
  name: string
  href: string
}

export const serviceBrandLinks: ServiceBrandLink[] = [
  {
    brand: "mtx",
    audience: "UK business websites",
    name: "MTX Studio",
    href: "https://mtxstudio.com",
  },
  {
    brand: "jepeteo",
    audience: "Greek agencies needing delivery capacity",
    name: "Jepeteo",
    href: "https://jepeteo.com",
  },
  {
    brand: "techverse",
    audience: "Greek business owners needing troubleshooting or site handover",
    name: "Techverse",
    href: TECHVERSE_URL,
  },
]
