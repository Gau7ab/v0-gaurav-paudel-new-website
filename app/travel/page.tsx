"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Mountain, MapPin, Calendar, ArrowRight, Clock } from "lucide-react"
import { SectionEyebrow } from "@/components/home/sparkle-accent"
import type { BlogPost } from "@/lib/cms-defaults"

export default function TravelPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch("/api/posts?type=travel", { cache: "no-store" })
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data)) setPosts(data)
        }
      } catch (error) {
        console.error("Error fetching travel stories:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchPosts()
  }, [])

  return (
    <main className="min-h-screen bg-background py-12 md:py-20">
      <div className="container mx-auto max-w-5xl px-4">
        <div className="mb-10">
          <SectionEyebrow label="On the Trail" />
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-3">
            Travel <span className="text-primary">Stories</span>
          </h1>
          <p className="text-muted-foreground max-w-xl">
            Dispatches, routes, and notes from treks across Nepal&apos;s mountains and valleys.
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            Loading travel stories...
          </div>
        ) : posts.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-dashed border-border bg-card/50">
            <p className="text-muted-foreground text-sm">No travel stories published yet.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/travel/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50"
              >
                {post.cover_image && (
                  <div className="relative h-48 w-full overflow-hidden bg-muted">
                    <img
                      src={post.cover_image}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
                    {post.title}
                  </h2>

                  {post.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {post.excerpt}
                    </p>
                  )}

                  <div className="space-y-1.5 text-xs text-muted-foreground mb-4">
                    {post.location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        {post.location}
                      </div>
                    )}
                    {post.altitude && (
                      <div className="flex items-center gap-1.5">
                        <Mountain className="h-3.5 w-3.5 text-primary" />
                        {post.altitude}
                      </div>
                    )}
                    {post.duration && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {post.duration}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-primary" />
                      {new Date(post.published_at || post.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </div>

                  <div className="mt-auto pt-3 border-t border-border/60 flex items-center justify-between text-xs font-semibold text-primary">
                    <span>Read story</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
