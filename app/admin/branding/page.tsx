"use client"

import { useEffect, useState } from "react"
import { AdminShell } from "@/components/admin/admin-shell"
import { ImageUploadField } from "@/components/admin/image-upload-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  Loader2,
} from "lucide-react"
import { defaultSiteSettings, type NavLinkItem, type SiteSettings } from "@/lib/cms-defaults"

export default function AdminBrandingPage() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/admin/settings", { cache: "no-store" })
        if (res.ok) {
          const data = await res.json()
          if (data.settings) setSettings(data.settings)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const navbar = settings.navbar

  const updateNavbar = (patch: Partial<SiteSettings["navbar"]>) => {
    setSettings((prev) => ({
      ...prev,
      navbar: { ...prev.navbar, ...patch },
    }))
  }

  const updateLink = (idx: number, patch: Partial<NavLinkItem>) => {
    const next = [...navbar.links]
    next[idx] = { ...next[idx], ...patch }
    updateNavbar({ links: next })
  }

  const moveLink = (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    if (target < 0 || target >= navbar.links.length) return
    const next = [...navbar.links]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    updateNavbar({ links: next })
  }

  const addLink = () => {
    const next: NavLinkItem = {
      id: `link-${Date.now()}`,
      label: "New Link",
      href: "/#about",
      group: "primary",
    }
    updateNavbar({ links: [...navbar.links, next] })
  }

  const deleteLink = (idx: number) => {
    updateNavbar({ links: navbar.links.filter((_, i) => i !== idx) })
  }

  const handleSave = async () => {
    setSaving(true)
    setSavedNotice(false)
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: { navbar } }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data.settings) setSettings(data.settings)
        setSavedNotice(true)
        setTimeout(() => setSavedNotice(false), 3000)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminShell
      title="Brand & Navbar"
      subtitle="Update the navbar logo, brand name, CTA button, and navigation links"
      actions={
        <Button
          onClick={handleSave}
          disabled={saving || loading}
          className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : savedNotice ? (
            <Check className="h-4 w-4" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{saving ? "Saving..." : savedNotice ? "Saved" : "Save Changes"}</span>
        </Button>
      }
    >
      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Loading settings...</div>
      ) : (
        <div className="space-y-8">
          {/* Live Preview */}
          <div className="rounded-2xl border border-border bg-muted/40 p-5">
            <p className="text-xs font-medium text-muted-foreground mb-3">Live Navbar Preview</p>
            <div className="rounded-full px-3 py-2 bg-card border border-border flex items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-2.5">
                {navbar.logoType === "image" && navbar.logoImageUrl ? (
                  <img
                    src={navbar.logoImageUrl}
                    alt={navbar.brandName}
                    className="h-8 w-8 rounded-full object-cover border border-border"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-display text-sm font-bold">
                    {navbar.logoText || "G"}
                  </span>
                )}
                <span className="font-display text-sm font-semibold text-foreground">
                  {navbar.brandName}
                  <span className="text-primary">{navbar.brandAccent}</span>
                </span>
              </div>

              <div className="hidden md:flex items-center gap-3 text-xs text-muted-foreground">
                {navbar.links
                  .filter((l) => l.group === "primary")
                  .slice(0, 6)
                  .map((l, i) => (
                    <span
                      key={l.id}
                      className={i === 0 ? "text-primary font-semibold" : undefined}
                    >
                      {l.label}
                    </span>
                  ))}
                {navbar.links.some((l) => l.group === "more") && <span>More ▾</span>}
              </div>

              {navbar.ctaLabel && (
                <span className="rounded-full bg-foreground text-background px-3.5 py-1 text-xs font-medium">
                  {navbar.ctaLabel}
                </span>
              )}
            </div>
          </div>

          {/* Logo & Brand Settings */}
          <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <h2 className="font-display text-base font-semibold">Logo &amp; Brand Identity</h2>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => updateNavbar({ logoType: "monogram" })}
                className={`rounded-full px-4 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  navbar.logoType === "monogram"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                Monogram Badge
              </button>
              <button
                type="button"
                onClick={() => updateNavbar({ logoType: "image" })}
                className={`rounded-full px-4 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  navbar.logoType === "image"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                Custom Logo Image
              </button>
            </div>

            {navbar.logoType === "monogram" ? (
              <div className="max-w-xs space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Monogram Letter(s)
                </label>
                <Input
                  value={navbar.logoText}
                  onChange={(e) => updateNavbar({ logoText: e.target.value.slice(0, 3) })}
                  placeholder="G"
                  className="bg-background border-border h-10 rounded-xl"
                />
              </div>
            ) : (
              <ImageUploadField
                label="Navbar Logo Image"
                value={navbar.logoImageUrl}
                onChange={(url) => updateNavbar({ logoImageUrl: url })}
                previewShape="circle"
                helper="Upload a square PNG/SVG/JPG logo or paste an image URL."
              />
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Brand Name</label>
                <Input
                  value={navbar.brandName}
                  onChange={(e) => updateNavbar({ brandName: e.target.value })}
                  className="bg-background border-border h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Accent Suffix (e.g. &ldquo;.&rdquo;)
                </label>
                <Input
                  value={navbar.brandAccent}
                  onChange={(e) => updateNavbar({ brandAccent: e.target.value })}
                  className="bg-background border-border h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  CTA Button Label
                </label>
                <Input
                  value={navbar.ctaLabel}
                  onChange={(e) => updateNavbar({ ctaLabel: e.target.value })}
                  placeholder="Let's Talk"
                  className="bg-background border-border h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">CTA Button Link</label>
                <Input
                  value={navbar.ctaHref}
                  onChange={(e) => updateNavbar({ ctaHref: e.target.value })}
                  placeholder="/#contact"
                  className="bg-background border-border h-10 rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* Navigation Links CRUD */}
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold">Navigation Links</h2>
                <p className="text-xs text-muted-foreground">
                  Edit labels, destinations, reorder, move between main bar &amp; More dropdown, or
                  delete.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={addLink} className="rounded-full gap-1.5">
                <Plus className="h-3.5 w-3.5" /> Add Link
              </Button>
            </div>

            <div className="space-y-2.5">
              {navbar.links.map((link, idx) => (
                <div
                  key={link.id}
                  className="grid grid-cols-1 md:grid-cols-12 items-center gap-2.5 rounded-xl border border-border bg-background/60 p-3"
                >
                  <Input
                    value={link.label}
                    onChange={(e) => updateLink(idx, { label: e.target.value })}
                    placeholder="Label"
                    className="md:col-span-3 h-9 rounded-lg bg-background"
                  />
                  <Input
                    value={link.href}
                    onChange={(e) => updateLink(idx, { href: e.target.value })}
                    placeholder="/#section or /blog"
                    className="md:col-span-4 h-9 rounded-lg bg-background"
                  />
                  <select
                    value={link.group}
                    onChange={(e) =>
                      updateLink(idx, { group: e.target.value as "primary" | "more" })
                    }
                    className="md:col-span-3 h-9 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
                  >
                    <option value="primary">Main Navbar</option>
                    <option value="more">More Dropdown</option>
                  </select>

                  <div className="md:col-span-2 flex items-center justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => moveLink(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => moveLink(idx, 1)}
                      disabled={idx === navbar.links.length - 1}
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      onClick={() => deleteLink(idx)}
                      aria-label="Delete link"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
