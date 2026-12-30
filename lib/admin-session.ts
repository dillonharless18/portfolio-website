// Admins can add facts to the chat's knowledge base, so the cookie is an HMAC keyed with
// ADMIN_TOKEN: a visitor who sets the cookie by hand cannot produce it.

import { createHmac, timingSafeEqual } from "node:crypto"

export const ADMIN_COOKIE = "ai-admin"

const safeEqual = (a: string, b: string) => {
  const aBytes = Buffer.from(a)
  const bBytes = Buffer.from(b)
  return aBytes.length === bBytes.length && timingSafeEqual(aBytes, bBytes)
}

export const isValidAdminToken = (candidate: unknown, adminToken = process.env.ADMIN_TOKEN) =>
  typeof candidate === "string" && candidate.length > 0 && !!adminToken && safeEqual(candidate, adminToken)

export const adminSessionValue = (adminToken: string) =>
  createHmac("sha256", adminToken).update("ai-admin-session").digest("hex")

export const isAdminSession = (cookieValue: string | undefined, adminToken = process.env.ADMIN_TOKEN) =>
  !!cookieValue && !!adminToken && safeEqual(cookieValue, adminSessionValue(adminToken))
