import { type NextRequest, NextResponse } from "next/server"
import { getAdminSessionFromRequest } from "@/lib/auth"
import { getStorageMode } from "@/lib/cms-store"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null })
  }
  return NextResponse.json({
    authenticated: true,
    user: session,
    storage: getStorageMode(),
  })
}
