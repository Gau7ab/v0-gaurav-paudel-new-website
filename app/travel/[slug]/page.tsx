"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Calendar, MapPin, Mountain, Clock, Compass } from "lucide-react"
import { Button } from "@/components/ui/button"
import { sanitizeHtml } from "@/lib/utils"
import type { BlogPost } from "@/lib/cms-defaults"

export default function TravelPostPage() {
  const params = useParams<{ slug: string }>()
  const slug = params?.slug
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/posts?slug=${encodeURIComponent(slug)}&type=travel`, {
          cache: "no-store",
        })
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data) && data.length > 0) {
            setPost(data[0])
          }
        }
      } catch (error) {
        console.error("Error fetching travel story:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchPost()
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-muted-foreground">
        Loading travel story...
      </div>
    )
  }

  if (!post) {
    return (
      <main className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">Travel story not found</h1>
        <Link href="/travel">
          <Button variant="outline" className="rounded-full gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Travel Log
          </Button>
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background pb-20">
      <div className="border-b border-border/60">
        <div className="container mx-auto max-w-3xl px-4 py-4">
          <Link
            href="/travel"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Travel Log
          </Link>
        </div>
      </div>

      <article className="container mx-auto max-w-3xl px-4 pt-10">
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-tight mb-4">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-6">
            {post.excerpt}
          </p>
        )}

        {(post.location || post.altitude || post.duration || post.difficulty) && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl border border-border bg-card mb-6 text-sm">
            {post.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <p className="text-[11px] text-muted-foreground">Location</p>
                  <p className="font-medium text-foreground">{post.location}</p>
                </div>
              </div>
            )}
            {post.altitude && (
              <div className="flex items-center gap-2">
                <Mountain className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <p className="text-[11px] text-muted-foreground">Altitude</p>
                  <p className="font-medium text-foreground">{post.altitude}</p>
                </div>
              </div>
            )}
            {post.duration && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <p className="text-[11px] text-muted-foreground">Duration</p>
                  <p className="font-medium text-foreground">{post.duration}</p>
                </div>
              </div>
            )}
            {post.difficulty && (
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <p className="text-[11px] text-muted-foreground">Difficulty</p>
                  <p className="font-medium text-foreground capitalize">{post.difficulty}</p>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-8">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            {new Date(post.published_at || post.created_at).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
          {post.author && <span>By {post.author}</span>}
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
      </article>
    </main>
  )
}
