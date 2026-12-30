import { type NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { getAdminSessionFromRequest } from "@/lib/auth"
import {
  createCollectionItem,
  deleteCollectionItem,
  getCollection,
  updateCollectionItem,
  type CollectionName,
} from "@/lib/cms-store"

export const dynamic = "force-dynamic"

const ALLOWED_TABLES = ["about", "skills", "experience", "education", "projects", "achievements", "treks"] as const
const DELETABLE_TABLES: CollectionName[] = [
  "skills",
  "experience",
  "education",
  "projects",
  "achievements",
  "treks",
]

function revalidateSite() {
  revalidatePath("/")
  revalidatePath("/resume")
  revalidatePath("/portfolio")
}

export async function GET(request: NextRequest) {
  const table = request.nextUrl.searchParams.get("table")
  if (!table || !ALLOWED_TABLES.includes(table as any)) {
    return NextResponse.json({ error: "Invalid table" }, { status: 400 })
  }

  try {
    const data = await getCollection(table as CollectionName | "about")
    return NextResponse.json({ data }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Content GET error:", error)
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { table, ...fields } = body
    if (!table || !ALLOWED_TABLES.includes(table)) {
      return NextResponse.json({ error: "Invalid table" }, { status: 400 })
    }
    const created = await createCollectionItem(table, fields)
    revalidateSite()
    return NextResponse.json({ data: created })
  } catch (error) {
    console.error("Content POST error:", error)
    return NextResponse.json({ error: "Failed to create" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { table, id, ...fields } = body
    if (!table || !ALLOWED_TABLES.includes(table) || id === undefined) {
      return NextResponse.json({ error: "Invalid table or ID" }, { status: 400 })
    }
    const updated = await updateCollectionItem(table, Number(id), fields)
    if (!updated) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 })
    }
    revalidateSite()
    return NextResponse.json({ data: updated })
  } catch (error) {
    console.error("Content PUT error:", error)
    return NextResponse.json({ error: "Failed to update" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const table = request.nextUrl.searchParams.get("table") as CollectionName | null
  const id = request.nextUrl.searchParams.get("id")
  if (!table || !id || !DELETABLE_TABLES.includes(table)) {
    return NextResponse.json({ error: "Invalid table or ID" }, { status: 400 })
  }

  try {
    await deleteCollectionItem(table, Number(id))
    revalidateSite()
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Content DELETE error:", error)
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 })
  }
}
