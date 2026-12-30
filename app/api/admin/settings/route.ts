import { type NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { getAdminSessionFromRequest } from "@/lib/auth"
import { getSiteSettings, saveSiteSettings } from "@/lib/cms-store"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const settings = await getSiteSettings()
    return NextResponse.json({ settings }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Settings GET error:", error)
    return NextResponse.json({ error: "Failed to load site settings" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const saved = await saveSiteSettings(body.settings || body)
    revalidatePath("/")
    revalidatePath("/resume")
    revalidatePath("/blog")
    revalidatePath("/travel")
    return NextResponse.json({ success: true, settings: saved })
  } catch (error) {
    console.error("Settings PUT error:", error)
    return NextResponse.json({ error: "Failed to save site settings" }, { status: 500 })
  }
}
