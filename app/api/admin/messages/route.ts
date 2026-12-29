import { type NextRequest, NextResponse } from "next/server"
import { getAdminSessionFromRequest } from "@/lib/auth"
import { deleteMessage, listMessages, updateMessageRead } from "@/lib/cms-store"

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const messages = await listMessages()
    return NextResponse.json({ messages })
  } catch (error) {
    console.error("Messages GET error:", error)
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    if (!body?.id) {
      return NextResponse.json({ error: "Message ID required" }, { status: 400 })
    }
    await updateMessageRead(Number(body.id), Boolean(body.is_read))
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Messages PATCH error:", error)
    return NextResponse.json({ error: "Failed to update message" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const id = request.nextUrl.searchParams.get("id")
  if (!id) {
    return NextResponse.json({ error: "Message ID required" }, { status: 400 })
  }

  try {
    await deleteMessage(Number(id))
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Messages DELETE error:", error)
    return NextResponse.json({ error: "Failed to delete message" }, { status: 500 })
  }
}
