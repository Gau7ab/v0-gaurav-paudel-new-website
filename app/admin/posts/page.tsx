"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AdminShell } from "@/components/admin/admin-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  PenLine,
  Mountain,
  Search,
  Pin,
  ExternalLink,
  Pencil,
  Trash2,
} from "lucide-react"
import type { BlogPost } from "@/lib/cms-defaults"

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState<"all" | "blog" | "travel">("all")
  const [search, setSearch] = useState("")

  const fetchPosts = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/posts?admin=true", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data)) setPosts(data)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  const handleTogglePublish = async (post: BlogPost) => {
    const res = await fetch(`/api/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: !post.is_published }),
    })
    if (res.ok) {
      const updated = await res.json()
      setPosts((prev) => prev.map((p) => (p.id === post.id ? updated : p)))
    }
  }

  const handleTogglePin = async (post: BlogPost) => {
    const res = await fetch(`/api/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_pinned: !post.is_pinned }),
    })
    if (res.ok) {
      const updated = await res.json()
      setPosts((prev) => prev.map((p) => (p.id === post.id ? updated : p)))
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this story permanently?")) return
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" })
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id))
    }
  }

  const filtered = posts.filter((p) => {
    const typeOk = filterType === "all" || p.type === filterType
    const q = search.toLowerCase()
    const searchOk =
      !q ||
      p.title.toLowerCase().includes(q) ||
      (p.slug || "").toLowerCase().includes(q) ||
      (p.category || "").toLowerCase().includes(q)
    return typeOk && searchOk
  })

  return (
    <AdminShell
      title="Blogs & Travel Stories"
      subtitle="Write, draft, pin, and publish articles directly to your website"
      actions={
        <div className="flex items-center gap-2">
          <Link href="/admin/posts/new?type=blog">
            <Button variant="outline" size="sm" className="rounded-full gap-1.5">
              <PenLine className="h-3.5 w-3.5" /> New Blog
            </Button>
          </Link>
          <Link href="/admin/posts/new?type=travel">
            <Button
              size="sm"
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
            >
              <Mountain className="h-3.5 w-3.5" /> New Travel Story
            </Button>
          </Link>
        </div>
      }
    >
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          {(["all", "blog", "travel"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterType(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                filterType === tab
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "all" ? `All (${posts.length})` : tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stories..."
            className="pl-9 h-9 rounded-full bg-card border-border text-sm"
          />
        </div>
      </div>

      {/* Posts List */}
      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Loading stories...</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-dashed border-border bg-card/40 space-y-3">
          <p className="text-sm text-muted-foreground">No stories found yet.</p>
          <Link href="/admin/posts/new?type=blog">
            <Button variant="outline" size="sm" className="rounded-full gap-1.5">
              <PenLine className="h-3.5 w-3.5" /> Write your first story
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((post) => {
            const liveUrl = post.type === "travel" ? `/travel/${post.slug}` : `/blog/${post.slug}`
            return (
              <div
                key={post.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {post.cover_image && (
                    <img
                      src={post.cover_image}
                      alt={post.title}
                      className="h-14 w-20 rounded-xl object-cover border border-border shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium capitalize text-foreground">
                        {post.type}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(post)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium cursor-pointer ${
                          post.is_published
                            ? "bg-primary/15 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {post.is_published ? "Published" : "Draft"}
                      </button>
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(post.updated_at || post.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-foreground truncate">
                      {post.title}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">/{post.slug}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleTogglePin(post)}
                    title={post.is_pinned ? "Unpin from homepage" : "Pin to homepage"}
                    className={`h-8 w-8 ${post.is_pinned ? "text-primary" : "text-muted-foreground"}`}
                  >
                    <Pin className="h-4 w-4" />
                  </Button>

                  {post.is_published && (
                    <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="View live">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  )}

                  <Link href={`/admin/posts/${post.id}/edit`}>
                    <Button variant="outline" size="sm" className="rounded-full gap-1.5 h-8 text-xs">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Button>
                  </Link>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(post.id)}
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    title="Delete story"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </AdminShell>
  )
}
