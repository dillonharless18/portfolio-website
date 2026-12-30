import { cookies } from "next/headers"
import { ADMIN_COOKIE, adminSessionValue, isValidAdminToken } from "@/lib/admin-session"
import { createRateLimiter } from "@/lib/rate-limit"

// Slow down guessing of the admin token.
const SIGN_IN_ATTEMPTS_PER_WINDOW = 5
const WINDOW_MS = 10 * 60 * 1000
const checkRateLimit = createRateLimiter({ limit: SIGN_IN_ATTEMPTS_PER_WINDOW, windowMs: WINDOW_MS })

export async function POST(req: Request) {
  const clientAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  const rateLimit = checkRateLimit(clientAddress)
  if (!rateLimit.allowed) {
    return new Response("Too many attempts", {
      status: 429,
      headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
    })
  }

  const { token } = await req.json().catch(() => ({ token: undefined }))
  if (!isValidAdminToken(token)) {
    return new Response("Unauthorized", { status: 401 })
  }

  (await cookies()).set(ADMIN_COOKIE, adminSessionValue(token), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8, // 8h
  })
  return new Response("ok")
}
