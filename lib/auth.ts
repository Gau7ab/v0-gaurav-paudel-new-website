import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"
import type { NextRequest } from "next/server"

export const ADMIN_COOKIE_NAME = "admin_session"

const secretKey =
  process.env.JWT_SECRET ||
  process.env.ADMIN_JWT_SECRET ||
  "omgaurav-cms-session-secret-change-in-prod"
const encodedKey = new TextEncoder().encode(secretKey)

export interface AdminSessionPayload {
  username: string
  role: "admin"
}

export async function signAdminToken(payload: AdminSessionPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey)
}

export async function verifyAdminToken(token: string): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ["HS256"],
    })
    if (typeof payload.username === "string" && payload.role === "admin") {
      return { username: payload.username, role: "admin" }
    }
    return null
  } catch {
    return null
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
    if (!token) return null
    return await verifyAdminToken(token)
  } catch {
    return null
  }
}

export async function getAdminSessionFromRequest(
  request: NextRequest,
): Promise<AdminSessionPayload | null> {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value
  if (!token) return null
  return await verifyAdminToken(token)
}

// Legacy exports kept for backwards compatibility with any untouched server actions
export async function encrypt(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey)
}

export async function decrypt(input: string): Promise<any> {
  const { payload } = await jwtVerify(input, encodedKey, {
    algorithms: ["HS256"],
  })
  return payload
}

export async function getSession() {
  return await getAdminSession()
}
