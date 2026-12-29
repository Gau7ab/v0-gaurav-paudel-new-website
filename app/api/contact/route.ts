import { type NextRequest, NextResponse } from "next/server"
import { createMessage } from "@/lib/cms-store"

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || ""
    let name = ""
    let email = ""
    let subject = ""
    let message = ""
    let isFormSubmit = false

    if (contentType.includes("application/json")) {
      const body = await request.json()
      name = String(body.name || "").trim()
      email = String(body.email || "").trim()
      subject = String(body.subject || "").trim()
      message = String(body.message || "").trim()
    } else {
      isFormSubmit = true
      const formData = await request.formData()
      name = String(formData.get("name") || "").trim()
      email = String(formData.get("email") || "").trim()
      subject = String(formData.get("subject") || "").trim()
      message = String(formData.get("message") || "").trim()
    }

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required" },
        { status: 400 },
      )
    }

    const saved = await createMessage({ name, email, subject, message })

    if (isFormSubmit) {
      return NextResponse.redirect(new URL("/thank-you", request.url), { status: 303 })
    }

    return NextResponse.json({ success: true, data: saved })
  } catch (error) {
    console.error("Contact POST error:", error)
    return NextResponse.json({ error: "Unable to send message" }, { status: 500 })
  }
}
