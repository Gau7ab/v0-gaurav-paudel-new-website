"use client"

import { useParams } from "next/navigation"
import { StoryEditor } from "@/components/admin/story-editor"

export default function EditPostPage() {
  const params = useParams<{ id: string }>()
  return <StoryEditor postId={params?.id} />
}
