import { cookies } from "next/headers"

export async function POST(req: Request) {
  const { token } = await req.json()
  console.log("type of token:", typeof token)
  console.log("token:", token)
  console.log("type of process.env.ADMIN_TOKEN:", typeof process.env.ADMIN_TOKEN)
  console.log("process.env.ADMIN_TOKEN:", process.env.ADMIN_TOKEN)
  if (token !== process.env.ADMIN_TOKEN) {
    console.log("Unauthorized")
    return new Response("Unauthorized", { status: 401 })
  }
  (await cookies()).set("ai-admin", "1", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8, // 8h
  })
  return new Response("ok")
}