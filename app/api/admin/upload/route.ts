import { type NextRequest, NextResponse } from "next/server"
import fs from "node:fs/promises"
import path from "node:path"
import { getAdminSessionFromRequest } from "@/lib/auth"

const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
}

const MAX_BYTES = 4 * 1024 * 1024 // 4 MB

export async function POST(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file")

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required" }, { status: 400 })
    }

    const ext = ALLOWED_TYPES[file.type]
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Upload PNG, JPG, WebP, GIF, or SVG." },
        { status: 400 },
      )
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File exceeds 4 MB limit" }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // In serverless prod (e.g. Vercel read-only FS), return an inline data URI seamlessly.
    // Locally (writable FS), save under public/uploads so URLs are crisp & cacheable.
    const safeName = file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "asset"

    const fileName = `${Date.now()}-${safeName}.${ext}`
    const uploadDir = path.join(process.cwd(), "public", "uploads")

    try {
      await fs.mkdir(uploadDir, { recursive: true })
      await fs.writeFile(path.join(uploadDir, fileName), buffer)
      return NextResponse.json({ url: `/uploads/${fileName}`, storage: "local" })
    } catch {
      const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`
      return NextResponse.json({ url: dataUrl, storage: "inline" })
    }
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Failed to upload image" }, { status: 500 })
  }
}
