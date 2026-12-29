import { redirect } from "next/navigation"

export default function LegacyTreksAdminRedirect() {
  redirect("/admin/collections")
}
