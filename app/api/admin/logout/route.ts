import { cookies } from "next/headers"
import { ADMIN_COOKIE } from "@/lib/admin-session"

export async function POST() {
  (await cookies()).delete(ADMIN_COOKIE)
  return new Response("ok")
}
