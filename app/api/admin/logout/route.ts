import { cookies } from "next/headers"
export async function POST() {
  (await cookies()).delete("ai-admin")
  return new Response("ok")
}