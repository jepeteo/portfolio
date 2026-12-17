// lib/contactCsrf.ts
import crypto from "node:crypto";
var CSRF_COOKIE_NAME = "contact_csrf_token";
var TOKEN_TTL_MS = 30 * 60 * 1e3;
function csrfSecretMissingInDeployment() {
  if (process.env.CSRF_SECRET) return false;
  const vercelEnv = process.env.VERCEL_ENV;
  return vercelEnv === "production" || vercelEnv === "preview";
}
function getSecret() {
  if (process.env.CSRF_SECRET) return process.env.CSRF_SECRET;
  if (csrfSecretMissingInDeployment()) {
    throw new Error("CSRF_SECRET is not set");
  }
  return process.env.PUBLIC_SITE_ORIGIN || "tm-portfolio-contact-csrf-fallback-secret";
}
function sign(payload) {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
}
function createCsrfToken() {
  const nonce = crypto.randomBytes(16).toString("hex");
  const expiry = Date.now() + TOKEN_TTL_MS;
  const payload = `${nonce}.${expiry}`;
  return `${payload}.${sign(payload)}`;
}
function headerString(value) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value.find((entry) => typeof entry === "string") ?? "";
  }
  return "";
}
function requestIsHttps(req) {
  const headers = req?.headers;
  if (!headers || typeof headers !== "object") return true;
  const proto = headerString(headers["x-forwarded-proto"]);
  if (proto) {
    return proto.split(",")[0].trim() === "https";
  }
  const host = headerString(headers.host);
  if (host.startsWith("localhost:") || host.startsWith("127.0.0.1:") || host === "localhost" || host === "127.0.0.1" || host.startsWith("[::1]")) {
    return false;
  }
  return true;
}
function buildCsrfCookie(token, secure) {
  const maxAge = TOKEN_TTL_MS / 1e3;
  const secureFlag = secure ? "; Secure" : "";
  return `${CSRF_COOKIE_NAME}=${token}; Max-Age=${maxAge}; Path=/; HttpOnly${secureFlag}; SameSite=Strict`;
}

// lib/contact/csrfHandler.ts
function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  let token;
  try {
    token = createCsrfToken();
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "CSRF_SECRET is not set"
    );
    res.status(500).json({ error: "Contact form is unavailable" });
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  res.setHeader(
    "Set-Cookie",
    buildCsrfCookie(token, requestIsHttps({ headers: req.headers ?? {} }))
  );
  res.status(200).json({ csrfToken: token });
}
export {
  handler as default
};
