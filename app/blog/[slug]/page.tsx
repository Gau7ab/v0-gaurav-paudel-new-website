"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Calendar, User, Eye, Share2, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { sanitizeHtml } from "@/lib/utils"
import type { BlogPost } from "@/lib/cms-defaults"

export default function BlogPostPage() {
  const params = useParams<{ slug: string }>()
  const slug = params?.slug
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!slug) return
    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/posts?slug=${encodeURIComponent(slug)}`, { cache: "no-store" })
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data) && data.length > 0) {
            setPost(data[0])
          }
        }
      } catch (error) {
        console.error("Error fetching post:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchPost()
  }, [slug])

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-muted-foreground">
        Loading story...
      </div>
    )
  }

  if (!post) {
    return (
      <main className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">Story not found</h1>
        <p className="text-sm text-muted-foreground">
          This article may have been moved or unpublished.
        </p>
        <Link href="/blog">
          <Button variant="outline" className="rounded-full gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Blog
          </Button>
        </Link>
      </main>
    )
  }

  const plainText = (post.content || "").replace(/<[^>]+>/g, " ")
  const readingTime = Math.max(1, Math.ceil(plainText.trim().split(/\s+/).filter(Boolean).length / 200))

  return (
    <main className="min-h-screen bg-background pb-20">
      <div className="border-b border-border/60">
        <div className="container mx-auto max-w-3xl px-4 py-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Blog
          </Link>
        </div>
      </div>

      <article className="container mx-auto max-w-3xl px-4 pt-10">
        {post.category && (
          <span className="inline-block rounded-full bg-primary/15 text-primary px-3 py-1 text-xs font-semibold mb-4">
            {post.category}
          </span>
        )}

        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-tight mb-4">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-6">
            {post.excerpt}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-border text-xs sm:text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary" />
              {new Date(post.published_at || post.created_at).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            {post.author && (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-primary" />
                {post.author}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              {post.view_count || 0} views
            </span>
            <span>{readingTime} min read</span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="rounded-full gap-1.5 text-xs"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Share2 className="h-3.5 w-3.5" />}
            {copied ? "Link copied" : "Share"}
          </Button>
        </div>

        {post.cover_image && (
          <div className="relative mb-10 overflow-hidden rounded-2xl border border-border bg-muted max-h-[460px]">
            <img
              src={post.cover_image}
              alt={post.title}
              className="w-full max-h-[460px] object-cover"
            />
          </div>
        )}

        <div
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content || "") }}
          className="article-content space-y-5 text-foreground/90 text-base sm:text-[17px] leading-[1.8] [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-foreground [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:mt-6 [&_h3]:mb-2 [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-primary [&_a]:underline [&_img]:rounded-xl [&_img]:my-6 [&_img]:max-w-full"
        />

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-border">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </article>
    </main>
  )
}
