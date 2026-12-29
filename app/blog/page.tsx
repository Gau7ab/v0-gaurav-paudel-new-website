"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Search, ArrowRight, Calendar, User } from "lucide-react"
import { SectionEyebrow } from "@/components/home/sparkle-accent"
import type { BlogPost } from "@/lib/cms-defaults"

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTag, setSelectedTag] = useState("")

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch("/api/posts?type=blog", { cache: "no-store" })
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data)) setPosts(data)
        }
      } catch (error) {
        console.error("Error fetching posts:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchPosts()
  }, [])

  const filteredPosts = posts.filter((post) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      (post.excerpt || "").toLowerCase().includes(q) ||
      (post.category || "").toLowerCase().includes(q)
    const matchesTag = !selectedTag || (post.tags || []).includes(selectedTag)
    return matchesSearch && matchesTag
  })

  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags || [])))

  return (
    <main className="min-h-screen bg-background py-12 md:py-20">
      <div className="container mx-auto max-w-4xl px-4">
        <div className="mb-10">
          <SectionEyebrow label="Journal" />
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-3">
            Blog &amp; <span className="text-primary">Notes</span>
          </h1>
          <p className="text-muted-foreground max-w-xl">
            Thoughts, essays, and lessons on management, technology, and building things in Nepal.
          </p>
        </div>

        {/* Search & Tags */}
        <div className="space-y-4 mb-10">
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 rounded-xl bg-card border-border"
            />
          </div>

          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedTag("")}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  !selectedTag
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                All
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selectedTag === tag
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Posts List */}
        {loading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">Loading stories...</div>
        ) : filteredPosts.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-dashed border-border bg-card/50">
            <p className="text-muted-foreground text-sm">No blog stories published yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col md:flex-row overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50"
              >
                {post.cover_image && (
                  <div className="relative h-52 md:h-auto md:w-60 shrink-0 overflow-hidden bg-muted">
                    <img
                      src={post.cover_image}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="flex-1 p-6 flex flex-col">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-2">
                    {post.category && (
                      <span className="font-semibold text-primary">{post.category}</span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(post.published_at || post.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    {post.author && (
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        {post.author}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-xl font-bold text-foreground group-hover:text-primary transition-colors mb-2">
                    {post.title}
                  </h2>

                  {post.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {post.excerpt}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-4 pt-3 border-t border-border/60">
                    <div className="flex flex-wrap gap-1.5">
                      {(post.tags || []).slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary shrink-0">
                      Read article <ArrowRight className="h-3.5 w-3.5" />
                    </span>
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
