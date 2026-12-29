import { type NextRequest, NextResponse } from "next/server"
import { ADMIN_COOKIE_NAME, signAdminToken } from "@/lib/auth"
import { verifyAdminCredentials } from "@/lib/cms-store"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const username = String(body?.username || "").trim()
    const password = String(body?.password || "")

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 })
    }

    const result = await verifyAdminCredentials(username, password)
    if (!result.ok || !result.username) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 })
    }

    const token = await signAdminToken({ username: result.username, role: "admin" })
    const response = NextResponse.json({
      success: true,
      user: { username: result.username, role: "admin" },
    })

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return response
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Unable to sign in right now" }, { status: 500 })
  }
}
