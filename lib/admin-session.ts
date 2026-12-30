// Admin sign-in for the AI chat. Admins can add facts to the chatbot's knowledge base,
// so the cookie must be something only the server can produce: an HMAC keyed with ADMIN_TOKEN.
// A visitor who sets the cookie by hand cannot guess that value.

import { createHmac, timingSafeEqual } from "node:crypto"

export const ADMIN_COOKIE = "ai-admin"

const safeEqual = (a: string, b: string) => {
  const aBytes = Buffer.from(a)
  const bBytes = Buffer.from(b)
  return aBytes.length === bBytes.length && timingSafeEqual(aBytes, bBytes)
}

/** Does this sign-in attempt carry the real admin token? Always false when no token is configured. */
export const isValidAdminToken = (candidate: unknown, adminToken = process.env.ADMIN_TOKEN) =>
  typeof candidate === "string" && candidate.length > 0 && !!adminToken && safeEqual(candidate, adminToken)

/** The cookie value handed out after a successful sign-in. */
export const adminSessionValue = (adminToken: string) =>
  createHmac("sha256", adminToken).update("ai-admin-session").digest("hex")

/** Is this cookie value one the server issued? Always false when no token is configured. */
export const isAdminSession = (cookieValue: string | undefined, adminToken = process.env.ADMIN_TOKEN) =>
  !!cookieValue && !!adminToken && safeEqual(cookieValue, adminSessionValue(adminToken))
