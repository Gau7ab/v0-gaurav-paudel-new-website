"use client"

import { useEffect, useState } from "react"
import { AdminShell } from "@/components/admin/admin-shell"
import { Button } from "@/components/ui/button"
import { Mail, Calendar, Trash2, Check, Inbox } from "lucide-react"
import type { ContactMessage } from "@/lib/cms-defaults"

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/messages", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data.messages)) setMessages(data.messages)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const toggleRead = async (msg: ContactMessage) => {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: msg.id, is_read: !msg.is_read }),
    })
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_read: !m.is_read } : m)),
      )
    }
  }

  const remove = async (id: number) => {
    if (!confirm("Delete this message?")) return
    const res = await fetch(`/api/admin/messages?id=${id}`, { method: "DELETE" })
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id))
    }
  }

  return (
    <AdminShell
      title="Messages Inbox"
      subtitle="Inquiries sent from your website's contact form"
    >
      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Loading inbox...</div>
      ) : messages.length === 0 ? (
        <div className="py-20 text-center rounded-2xl border border-dashed border-border bg-card/40 space-y-2">
          <Inbox className="h-10 w-10 text-muted-foreground/40 mx-auto" />
          <p className="font-medium text-foreground">Your inbox is empty</p>
          <p className="text-xs text-muted-foreground">
            Messages submitted via your Contact form will show up here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl border p-5 transition-colors ${
                msg.is_read
                  ? "border-border bg-card/70"
                  : "border-primary/40 bg-card shadow-sm"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    {!msg.is_read && <span className="h-2 w-2 rounded-full bg-primary" />}
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {msg.subject || "Website Inquiry"}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-1">
                    <span className="font-medium text-foreground/80">{msg.name}</span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3" /> {msg.email}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(msg.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => toggleRead(msg)}
                    className="rounded-full h-8 text-xs gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {msg.is_read ? "Mark Unread" : "Mark Read"}
                  </Button>
                  <a href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || "Your message")}`}>
                    <Button size="sm" className="rounded-full h-8 text-xs bg-primary text-primary-foreground">
                      Reply
                    </Button>
                  </a>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(msg.id)}
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    aria-label="Delete message"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  )
}
