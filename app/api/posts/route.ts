import { type NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { getAdminSessionFromRequest } from "@/lib/auth"
import { createPost, listPosts } from "@/lib/cms-store"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const adminParam = searchParams.get("admin") === "true"
    const type = searchParams.get("type")
    const pinned = searchParams.get("pinned") === "true"
    const slug = searchParams.get("slug")
    const limitParam = searchParams.get("limit")
    const limit = limitParam ? Number(limitParam) : undefined

    let includeDrafts = false
    if (adminParam) {
      const session = await getAdminSessionFromRequest(request)
      if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      }
      includeDrafts = true
    }

    const posts = await listPosts({
      includeDrafts,
      type,
      pinned,
      slug,
      limit,
    })

    return NextResponse.json(posts, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("Posts GET error:", error)
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    if (!body?.title || !body?.content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 })
    }

    const created = await createPost(body)
    revalidatePath("/")
    revalidatePath("/blog")
    revalidatePath("/travel")
    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error("Posts POST error:", error)
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 })
  }
}
