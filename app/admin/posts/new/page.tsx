import { Suspense } from "react"
import { StoryEditor } from "@/components/admin/story-editor"

interface NewPostPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function NewPostPage({ searchParams }: NewPostPageProps) {
  const params = await searchParams
  const postType = params.type === "travel" ? "travel" : "blog"

  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading editor...</div>}>
      <StoryEditor initialType={postType} />
    </Suspense>
  )
}
