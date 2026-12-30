"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AdminShell } from "@/components/admin/admin-shell"
import { Button } from "@/components/ui/button"
import {
  Palette,
  Layers,
  Database,
  FileText,
  Inbox,
  ArrowRight,
  PenLine,
  Mountain,
} from "lucide-react"

interface OverviewStats {
  posts: number
  publishedPosts: number
  projects: number
  treks: number
  experience: number
  skills: number
  unreadMessages: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<OverviewStats>({
    posts: 0,
    publishedPosts: 0,
    projects: 0,
    treks: 0,
    experience: 0,
    skills: 0,
    unreadMessages: 0,
  })
  const [loading, setLoading] = useState(true)
  const [storageMode, setStorageMode] = useState<"neon" | "local" | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const [sessionRes, portfolioRes, postsRes, messagesRes] = await Promise.all([
          fetch("/api/admin/session", { cache: "no-store" }),
          fetch("/api/portfolio", { cache: "no-store" }),
          fetch("/api/posts?admin=true", { cache: "no-store" }),
          fetch("/api/admin/messages", { cache: "no-store" }),
        ])
        if (sessionRes.ok) {
          const sess = await sessionRes.json()
          if (sess.storage) setStorageMode(sess.storage)
        }
        const portfolio = portfolioRes.ok ? await portfolioRes.json() : {}
        const posts = postsRes.ok ? await postsRes.json() : []
        const msgData = messagesRes.ok ? await messagesRes.json() : { messages: [] }
        const messages = Array.isArray(msgData.messages) ? msgData.messages : []

        setStats({
          posts: Array.isArray(posts) ? posts.length : 0,
          publishedPosts: Array.isArray(posts)
            ? posts.filter((p: any) => p.is_published).length
            : 0,
          projects: Array.isArray(portfolio.projects) ? portfolio.projects.length : 0,
          treks: Array.isArray(portfolio.treks) ? portfolio.treks.length : 0,
          experience: Array.isArray(portfolio.experience) ? portfolio.experience.length : 0,
          skills: Array.isArray(portfolio.skills) ? portfolio.skills.length : 0,
          unreadMessages: messages.filter((m: any) => !m.is_read).length,
        })
      } catch (err) {
        console.error("Failed to load stats:", err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const quickCards = [
    {
      href: "/admin/branding",
      icon: Palette,
      title: "Brand & Navbar",
      description: "Change the navbar logo (image or monogram), brand name, CTA, and menu links.",
    },
    {
      href: "/admin/sections",
      icon: Layers,
      title: "Homepage Sections",
      description:
        "Edit Hero, Marquee Ribbon, About Me, Contact, Footer, and toggle section visibility.",
    },
    {
      href: "/admin/collections",
      icon: Database,
      title: "Portfolio Items",
      description:
        "Add, edit, or delete Experience roles, Projects, Treks, Education, Achievements, and Skills.",
    },
    {
      href: "/admin/posts",
      icon: FileText,
      title: "Blogs & Travel Stories",
      description: "Write rich articles and trek stories, manage drafts, pin favorites, and publish.",
    },
    {
      href: "/admin/messages",
      icon: Inbox,
      title: "Messages Inbox",
      description: `Read and respond to contact inquiries (${stats.unreadMessages} unread).`,
    },
  ]

  return (
    <AdminShell
      title="Overview"
      subtitle="Control every section, logo, portfolio item, and story on omgaurav.com.np"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {storageMode && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground">
              <span
                className={`h-2 w-2 rounded-full ${
                  storageMode === "neon" ? "bg-emerald-500" : "bg-primary"
                }`}
              />
              {storageMode === "neon" ? "Neon PostgreSQL Live" : "Local JSON Fallback"}
            </span>
          )}
          <Link href="/admin/posts/new?type=blog">
            <Button size="sm" variant="outline" className="rounded-full gap-1.5">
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
      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {[
          { label: "Published Stories", value: `${stats.publishedPosts}/${stats.posts}` },
          { label: "Projects", value: stats.projects },
          { label: "Treks", value: stats.treks },
          { label: "Experience", value: stats.experience },
          { label: "Skills", value: stats.skills },
          { label: "Unread Inbox", value: stats.unreadMessages },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-border bg-card p-4"
          >
            <div className="font-display text-2xl font-bold text-primary">
              {loading ? "—" : item.value}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Section Shortcuts */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {quickCards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 hover:border-primary/50 transition-colors"
            >
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="font-display text-base font-semibold text-foreground group-hover:text-primary transition-colors mb-1.5">
                  {card.title}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {card.description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Manage <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          )
        })}
      </div>
    </AdminShell>
  )
}
