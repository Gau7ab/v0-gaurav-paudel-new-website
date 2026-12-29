import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/auth"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Redirect legacy /admin/login to /login
  if (pathname === "/admin/login") {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Protect all /admin/* routes using real signed HttpOnly JWT session cookie
  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value
    const session = token ? await verifyAdminToken(token) : null

    if (!session) {
      const loginUrl = new URL("/login", request.url)
      loginUrl.searchParams.set("next", pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export default proxy

export const config = {
  matcher: ["/admin/:path*"],
}
