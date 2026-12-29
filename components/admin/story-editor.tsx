"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { AdminShell } from "@/components/admin/admin-shell"
import { ImageUploadField } from "@/components/admin/image-upload-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { sanitizeHtml } from "@/lib/utils"
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  Link2,
  ImagePlus,
  Eye,
  PenLine,
  Save,
  Send,
  Loader2,
  Pin,
} from "lucide-react"

interface StoryEditorProps {
  postId?: string
  initialType?: "blog" | "travel"
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

export function StoryEditor({ postId, initialType = "blog" }: StoryEditorProps) {
  const router = useRouter()
  const editorRef = useRef<HTMLDivElement>(null)
  const inlineImgInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(Boolean(postId))
  const [saving, setSaving] = useState(false)
  const [mode, setMode] = useState<"write" | "preview">("write")
  const [error, setError] = useState("")
  const [slugTouched, setSlugTouched] = useState(Boolean(postId))

  const [type, setType] = useState<"blog" | "travel">(initialType)
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [content, setContent] = useState("")
  const [coverImage, setCoverImage] = useState("")
  const [author, setAuthor] = useState("Om Prakash Paudel Gaurav")
  const [category, setCategory] = useState("")
  const [tagsText, setTagsText] = useState("")
  const [location, setLocation] = useState("")
  const [altitude, setAltitude] = useState("")
  const [duration, setDuration] = useState("")
  const [difficulty, setDifficulty] = useState("")
  const [metaTitle, setMetaTitle] = useState("")
  const [metaDescription, setMetaDescription] = useState("")
  const [isPinned, setIsPinned] = useState(false)
  const [isPublished, setIsPublished] = useState(false)

  useEffect(() => {
    if (!postId) return
    const load = async () => {
      try {
        const res = await fetch(`/api/posts/${postId}?admin=true`, { cache: "no-store" })
        if (!res.ok) {
          setError("Could not load story.")
          return
        }
        const post = await res.json()
        setType(post.type === "travel" ? "travel" : "blog")
        setTitle(post.title || "")
        setSlug(post.slug || "")
        setExcerpt(post.excerpt || "")
        setContent(post.content || "")
        setCoverImage(post.cover_image || "")
        setAuthor(post.author || "Om Prakash Paudel Gaurav")
        setCategory(post.category || "")
        setTagsText(Array.isArray(post.tags) ? post.tags.join(", ") : "")
        setLocation(post.location || "")
        setAltitude(post.altitude || "")
        setDuration(post.duration || "")
        setDifficulty(post.difficulty || "")
        setMetaTitle(post.meta_title || "")
        setMetaDescription(post.meta_description || "")
        setIsPinned(Boolean(post.is_pinned))
        setIsPublished(Boolean(post.is_published))
        if (editorRef.current) {
          editorRef.current.innerHTML = post.content || ""
        }
      } catch {
        setError("Failed to load story.")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [postId])

  // Sync HTML into contentEditable when toggling back from preview
  useEffect(() => {
    if (mode === "write" && editorRef.current && editorRef.current.innerHTML !== content) {
      editorRef.current.innerHTML = content
    }
  }, [mode, loading])

  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!slugTouched) {
      setSlug(slugify(val))
    }
  }

  const runCmd = (command: string, value?: string) => {
    editorRef.current?.focus()
    document.execCommand(command, false, value)
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML)
    }
  }

  const insertLink = () => {
    const url = prompt("Enter URL (https://...):")
    if (url) runCmd("createLink", url)
  }

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData })
      const data = await res.json()
      if (res.ok && data.url) {
        runCmd("insertImage", data.url)
      }
    } finally {
      if (inlineImgInputRef.current) inlineImgInputRef.current.value = ""
    }
  }

  const handleSubmit = async (publishNow: boolean) => {
    const currentHtml = editorRef.current ? editorRef.current.innerHTML : content
    if (!title.trim()) {
      setError("Please add a title before saving.")
      return
    }
    if (!currentHtml.replace(/<[^>]+>/g, "").trim()) {
      setError("Please write some content for your story.")
      return
    }

    setSaving(true)
    setError("")

    const payload = {
      type,
      title: title.trim(),
      slug: (slug.trim() || slugify(title)).trim(),
      excerpt: excerpt.trim(),
      content: currentHtml,
      cover_image: coverImage.trim(),
      author: author.trim() || "Om Prakash Paudel Gaurav",
      category: category.trim(),
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      location: location.trim(),
      altitude: altitude.trim(),
      duration: duration.trim(),
      difficulty: difficulty.trim(),
      meta_title: metaTitle.trim(),
      meta_description: metaDescription.trim(),
      is_pinned: isPinned,
      is_published: publishNow,
    }

    try {
      const url = postId ? `/api/posts/${postId}` : "/api/posts"
      const method = postId ? "PUT" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Could not save story.")
        return
      }
      router.push("/admin/posts")
      router.refresh()
    } catch {
      setError("Network error while saving story.")
    } finally {
      setSaving(false)
    }
  }

  const plainText = content.replace(/<[^>]+>/g, " ").trim()
  const wordCount = plainText ? plainText.split(/\s+/).length : 0
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200))

  return (
    <AdminShell
      title={postId ? "Edit Story" : "Write New Story"}
      subtitle={`${wordCount} words · ~${readMinutes} min read`}
      actions={
        <div className="flex items-center gap-2">
          <Link href="/admin/posts">
            <Button variant="ghost" size="sm" className="rounded-full gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5" /> Stories
            </Button>
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving || loading}
            onClick={() => handleSubmit(false)}
            className="rounded-full gap-1.5"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={saving || loading}
            onClick={() => handleSubmit(true)}
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            {isPublished ? "Update Live" : "Publish"}
          </Button>
        </div>
      }
    >
      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Loading editor...</div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* MAIN WRITING COLUMN */}
          <div className="lg:col-span-8 space-y-5">
            {error && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
                {error}
              </div>
            )}

            <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <Input
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Story title..."
                className="border-none bg-transparent px-0 text-2xl sm:text-3xl font-display font-bold h-auto focus-visible:ring-0"
              />

              <Textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Write a short 1–2 sentence summary shown on cards and previews..."
                rows={2}
                className="bg-background rounded-xl text-sm"
              />
            </div>

            {/* Rich Text Toolbar + Canvas */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-b border-border bg-muted/40">
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => runCmd("formatBlock", "H2")}
                    className="p-2 rounded-lg hover:bg-muted text-foreground"
                    title="Heading 2"
                  >
                    <Heading2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => runCmd("formatBlock", "H3")}
                    className="p-2 rounded-lg hover:bg-muted text-foreground"
                    title="Heading 3"
                  >
                    <Heading3 className="h-4 w-4" />
                  </button>
                  <span className="h-4 w-px bg-border mx-1" />
                  <button
                    type="button"
                    onClick={() => runCmd("bold")}
                    className="p-2 rounded-lg hover:bg-muted text-foreground"
                    title="Bold"
                  >
                    <Bold className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => runCmd("italic")}
                    className="p-2 rounded-lg hover:bg-muted text-foreground"
                    title="Italic"
                  >
                    <Italic className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => runCmd("underline")}
                    className="p-2 rounded-lg hover:bg-muted text-foreground"
                    title="Underline"
                  >
                    <Underline className="h-4 w-4" />
                  </button>
                  <span className="h-4 w-px bg-border mx-1" />
                  <button
                    type="button"
                    onClick={() => runCmd("formatBlock", "BLOCKQUOTE")}
                    className="p-2 rounded-lg hover:bg-muted text-foreground"
                    title="Quote"
                  >
                    <Quote className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => runCmd("insertUnorderedList")}
                    className="p-2 rounded-lg hover:bg-muted text-foreground"
                    title="Bullet List"
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => runCmd("insertOrderedList")}
                    className="p-2 rounded-lg hover:bg-muted text-foreground"
                    title="Numbered List"
                  >
                    <ListOrdered className="h-4 w-4" />
                  </button>
                  <span className="h-4 w-px bg-border mx-1" />
                  <button
                    type="button"
                    onClick={insertLink}
                    className="p-2 rounded-lg hover:bg-muted text-foreground"
                    title="Insert Link"
                  >
                    <Link2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => inlineImgInputRef.current?.click()}
                    className="p-2 rounded-lg hover:bg-muted text-foreground"
                    title="Insert Image"
                  >
                    <ImagePlus className="h-4 w-4" />
                  </button>
                  <input
                    ref={inlineImgInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleInlineImageUpload}
                    className="hidden"
                  />
                </div>

                <div className="flex items-center rounded-full border border-border bg-background p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setMode("write")}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 cursor-pointer ${
                      mode === "write" ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground"
                    }`}
                  >
                    <PenLine className="h-3 w-3" /> Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("preview")}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 cursor-pointer ${
                      mode === "preview" ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground"
                    }`}
                  >
                    <Eye className="h-3 w-3" /> Preview
                  </button>
                </div>
              </div>

              {mode === "write" ? (
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={(e) => setContent(e.currentTarget.innerHTML)}
                  data-placeholder="Start writing your story here..."
                  className="min-h-[420px] p-6 text-base leading-relaxed text-foreground focus:outline-none [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2 [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-primary [&_a]:underline [&_img]:rounded-xl [&_img]:my-4 [&_img]:max-w-full"
                />
              ) : (
                <div
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(content || "<p>Nothing written yet.</p>") }}
                  className="min-h-[420px] p-6 space-y-4 text-base leading-relaxed text-foreground [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_img]:rounded-xl [&_img]:max-w-full"
                />
              )}
            </div>
          </div>

          {/* RIGHT METADATA SIDEBAR */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <h2 className="font-display text-sm font-semibold">Story Settings</h2>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setType("blog")}
                  className={`rounded-xl py-2 text-xs font-medium border cursor-pointer ${
                    type === "blog"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border text-muted-foreground"
                  }`}
                >
                  Blog Article
                </button>
                <button
                  type="button"
                  onClick={() => setType("travel")}
                  className={`rounded-xl py-2 text-xs font-medium border cursor-pointer ${
                    type === "travel"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border text-muted-foreground"
                  }`}
                >
                  Travel Story
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">URL Slug</label>
                <Input
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true)
                    setSlug(slugify(e.target.value))
                  }}
                  placeholder="my-story-slug"
                  className="bg-background rounded-xl h-9 text-xs font-mono"
                />
                <p className="text-[11px] text-muted-foreground">
                  Live URL: /{type === "travel" ? "travel" : "blog"}/{slug || "your-slug"}
                </p>
              </div>

              <ImageUploadField
                label="Cover Image"
                value={coverImage}
                onChange={setCoverImage}
                previewShape="wide"
              />

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Category</label>
                <Input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder={type === "travel" ? "Himalayan Trek" : "Leadership / Tech"}
                  className="bg-background rounded-xl h-9 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Tags (comma separated)
                </label>
                <Input
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="nepal, mba, trekking"
                  className="bg-background rounded-xl h-9 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Author</label>
                <Input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="bg-background rounded-xl h-9 text-sm"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs font-medium text-foreground pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                <Pin className="h-3.5 w-3.5 text-primary" />
                <span>Pin to Homepage Stories</span>
              </label>
            </div>

            {type === "travel" && (
              <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <h2 className="font-display text-sm font-semibold">Trek / Travel Details</h2>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location (e.g. Manang, Nepal)"
                  className="bg-background rounded-xl h-9 text-sm"
                />
                <Input
                  value={altitude}
                  onChange={(e) => setAltitude(e.target.value)}
                  placeholder="Altitude (e.g. 4,919m)"
                  className="bg-background rounded-xl h-9 text-sm"
                />
                <Input
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="Duration (e.g. 7 days)"
                  className="bg-background rounded-xl h-9 text-sm"
                />
                <Input
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  placeholder="Difficulty (Easy / Moderate / Difficult)"
                  className="bg-background rounded-xl h-9 text-sm"
                />
              </div>
            )}

            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h2 className="font-display text-sm font-semibold">SEO Metadata (Optional)</h2>
              <Input
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="Custom SEO title"
                className="bg-background rounded-xl h-9 text-sm"
              />
              <Textarea
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Custom meta description"
                rows={2}
                className="bg-background rounded-xl text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
