import { type NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { getAdminSessionFromRequest } from "@/lib/auth"
import { deletePost, getPostById, updatePost } from "@/lib/cms-store"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params
    const adminParam = request.nextUrl.searchParams.get("admin") === "true"
    let includeDrafts = false

    if (adminParam) {
      const session = await getAdminSessionFromRequest(request)
      if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      }
      includeDrafts = true
    }

    const post = await getPostById(id, includeDrafts)
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 })
    }

    return NextResponse.json(post)
  } catch (error) {
    console.error("Post GET error:", error)
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await props.params
    const body = await request.json()
    const updated = await updatePost(id, body)
    if (!updated) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 })
    }
    revalidatePath("/")
    revalidatePath("/blog")
    revalidatePath("/travel")
    return NextResponse.json(updated)
  } catch (error) {
    console.error("Post PUT error:", error)
    return NextResponse.json({ error: "Failed to update post" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await props.params
    const body = await request.json()
    const updated = await updatePost(id, body)
    if (!updated) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 })
    }
    revalidatePath("/")
    revalidatePath("/blog")
    revalidatePath("/travel")
    return NextResponse.json(updated)
  } catch (error) {
    console.error("Post PATCH error:", error)
    return NextResponse.json({ error: "Failed to update post" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await props.params
    await deletePost(id)
    revalidatePath("/")
    revalidatePath("/blog")
    revalidatePath("/travel")
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Post DELETE error:", error)
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 })
  }
}
