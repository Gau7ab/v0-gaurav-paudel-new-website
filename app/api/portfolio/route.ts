import { NextResponse } from "next/server"
import { getFullPortfolio } from "@/lib/cms-store"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const payload = await getFullPortfolio()
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("Portfolio fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch portfolio data" }, { status: 500 })
  }
}
