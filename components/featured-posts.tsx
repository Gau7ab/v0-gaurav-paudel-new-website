"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Calendar, MapPin } from "lucide-react"
import { SectionEyebrow } from "@/components/home/sparkle-accent"
import type { BlogPost } from "@/lib/cms-defaults"

interface FeaturedPostsProps {
  eyebrow?: string
  headingPrefix?: string
  headingHighlight?: string
  subtitle?: string
}

export function FeaturedPosts({
  eyebrow = "Journal",
  headingPrefix = "Latest",
  headingHighlight = "Stories",
  subtitle = "Notes on leadership, technology, and trails across Nepal.",
}: FeaturedPostsProps) {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        // Prefer pinned stories; fall back to latest published stories if none are pinned yet
        const pinnedRes = await fetch("/api/posts?pinned=true&limit=3", { cache: "no-store" })
        if (pinnedRes.ok) {
          const pinnedData = await pinnedRes.json()
          if (Array.isArray(pinnedData) && pinnedData.length > 0) {
            setPosts(pinnedData)
            return
          }
        }
        const latestRes = await fetch("/api/posts?limit=3", { cache: "no-store" })
        if (latestRes.ok) {
          const latestData = await latestRes.json()
          if (Array.isArray(latestData)) {
            setPosts(latestData.slice(0, 3))
          }
        }
      } catch {
        // Silently ignore if offline
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading || posts.length === 0) {
    return null
  }

  return (
    <section id="stories" className="py-20 md:py-24 bg-background border-t border-border/60">
      <div className="container mx-auto max-w-5xl px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <SectionEyebrow label={eyebrow} />
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              {headingPrefix} <span className="text-primary">{headingHighlight}</span>
            </h2>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-primary transition-colors"
            >
              All Blog Notes <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <span className="text-border">·</span>
            <Link
              href="/travel"
              className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-primary transition-colors"
            >
              Travel Log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {subtitle && <p className="text-sm text-muted-foreground mb-8 max-w-xl">{subtitle}</p>}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => {
            const href = post.type === "travel" ? `/travel/${post.slug}` : `/blog/${post.slug}`
            return (
              <Link
                key={post.id}
                href={href}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50"
              >
                {post.cover_image && (
                  <div className="relative h-44 w-full overflow-hidden bg-muted">
                    <img
                      src={post.cover_image}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground mb-2">
                    <span className="font-medium text-primary capitalize">
                      {post.type === "travel" ? "Travel Story" : post.category || "Blog"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(post.published_at || post.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
                    {post.title}
                  </h3>

                  {post.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{post.excerpt}</p>
                  )}

                  <div className="mt-auto pt-3 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                    {post.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-primary" />
                        {post.location}
                      </span>
                    ) : (
                      <span>{post.author || "Om Prakash Paudel"}</span>
                    )}
                    <span className="inline-flex items-center gap-1 font-medium text-primary">
                      Read <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
