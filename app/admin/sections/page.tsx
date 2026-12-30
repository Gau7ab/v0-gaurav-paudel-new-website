"use client"

import { useEffect, useState } from "react"
import { AdminShell } from "@/components/admin/admin-shell"
import { ImageUploadField } from "@/components/admin/image-upload-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Save, Check, Loader2, Plus, Trash2, Eye, EyeOff } from "lucide-react"
import {
  defaultSiteSettings,
  type SiteSettings,
  type SocialLinkItem,
} from "@/lib/cms-defaults"

type SectionTab = "hero" | "ribbon" | "research" | "about" | "visibility" | "contact"

export default function AdminSectionsPage() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings)
  const [activeTab, setActiveTab] = useState<SectionTab>("hero")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)
  const [newRibbonItem, setNewRibbonItem] = useState("")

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

  const handleSave = async () => {
    setSaving(true)
    setSavedNotice(false)
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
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

  const updateHero = (patch: Partial<SiteSettings["hero"]>) =>
    setSettings((prev) => ({ ...prev, hero: { ...prev.hero, ...patch } }))

  const updateAbout = (patch: Partial<SiteSettings["about"]>) =>
    setSettings((prev) => ({ ...prev, about: { ...prev.about, ...patch } }))

  const updateRibbon = (patch: Partial<SiteSettings["ribbon"]>) =>
    setSettings((prev) => ({ ...prev, ribbon: { ...prev.ribbon, ...patch } }))

  const updateContact = (patch: Partial<SiteSettings["contact"]>) =>
    setSettings((prev) => ({ ...prev, contact: { ...prev.contact, ...patch } }))

  const updateResearch = (patch: Partial<SiteSettings["research"]>) =>
    setSettings((prev) => ({ ...prev, research: { ...prev.research, ...patch } }))

  const updateTerrain = (patch: Partial<SiteSettings["terrain"]>) =>
    setSettings((prev) => ({ ...prev, terrain: { ...prev.terrain, ...patch } }))

  const addSocial = () => {
    const next: SocialLinkItem = {
      id: `soc-${Date.now()}`,
      platform: "website",
      label: "Website",
      href: "https://",
    }
    updateHero({ socialLinks: [...settings.hero.socialLinks, next] })
  }

  const updateSocial = (idx: number, patch: Partial<SocialLinkItem>) => {
    const next = [...settings.hero.socialLinks]
    next[idx] = { ...next[idx], ...patch }
    updateHero({ socialLinks: next })
  }

  const removeSocial = (idx: number) => {
    updateHero({ socialLinks: settings.hero.socialLinks.filter((_, i) => i !== idx) })
  }

  const tabs: { id: SectionTab; label: string }[] = [
    { id: "hero", label: "Hero & Socials" },
    { id: "ribbon", label: "Marquee Ribbon" },
    { id: "research", label: "Research & 3D Terrain" },
    { id: "about", label: "About Me" },
    { id: "visibility", label: "Section Headings & Visibility" },
    { id: "contact", label: "Contact & Footer" },
  ]

  return (
    <AdminShell
      title="Homepage Sections"
      subtitle="Edit every text block, image, social link, ticker item, and section visibility"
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
          <span>{saving ? "Saving..." : savedNotice ? "Saved" : "Save All Changes"}</span>
        </Button>
      }
    >
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === t.id
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Loading sections...</div>
      ) : (
        <div className="space-y-6">
          {/* HERO TAB */}
          {activeTab === "hero" && (
            <>
              <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
                <h2 className="font-display text-base font-semibold">Hero Content &amp; Portrait</h2>

                <ImageUploadField
                  label="Hero Portrait Image"
                  value={settings.hero.portraitUrl}
                  onChange={(url) => updateHero({ portraitUrl: url })}
                  helper="Transparent PNG portrait looks best over the striped circle."
                />

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Greeting</label>
                    <Input
                      value={settings.hero.greeting}
                      onChange={(e) => updateHero({ greeting: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground">Display Name</label>
                    <Input
                      value={settings.hero.name}
                      onChange={(e) => updateHero({ name: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Top Pill Badge</label>
                    <Input
                      value={settings.hero.badgeText}
                      onChange={(e) => updateHero({ badgeText: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Location / Short Tag
                    </label>
                    <Input
                      value={settings.hero.locationTag}
                      onChange={(e) => updateHero({ locationTag: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Subtitle</label>
                  <Input
                    value={settings.hero.subtitle}
                    onChange={(e) => updateHero({ subtitle: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Right-Side Personal Quote
                  </label>
                  <Textarea
                    value={settings.hero.quote}
                    onChange={(e) => updateHero({ quote: e.target.value })}
                    rows={3}
                    className="bg-background rounded-xl"
                  />
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Primary CTA Label
                    </label>
                    <Input
                      value={settings.hero.primaryCtaLabel}
                      onChange={(e) => updateHero({ primaryCtaLabel: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Primary CTA Link
                    </label>
                    <Input
                      value={settings.hero.primaryCtaHref}
                      onChange={(e) => updateHero({ primaryCtaHref: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Secondary CTA Label
                    </label>
                    <Input
                      value={settings.hero.secondaryCtaLabel}
                      onChange={(e) => updateHero({ secondaryCtaLabel: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Secondary CTA Link
                    </label>
                    <Input
                      value={settings.hero.secondaryCtaHref}
                      onChange={(e) => updateHero({ secondaryCtaHref: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Circular Stamp Text
                    </label>
                    <Input
                      value={settings.hero.stampText}
                      onChange={(e) => updateHero({ stampText: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Trek Peak Stat
                    </label>
                    <Input
                      value={settings.hero.trekPeakLabel}
                      onChange={(e) => updateHero({ trekPeakLabel: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Trek Stat Subtext
                    </label>
                    <Input
                      value={settings.hero.trekSubtext}
                      onChange={(e) => updateHero({ trekSubtext: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                </div>
              </div>

              {/* Social Links CRUD */}
              <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-semibold">Social Links</h2>
                    <p className="text-xs text-muted-foreground">
                      Shown in the Hero section and Footer.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={addSocial} className="rounded-full gap-1.5">
                    <Plus className="h-3.5 w-3.5" /> Add Social
                  </Button>
                </div>

                <div className="space-y-2.5">
                  {settings.hero.socialLinks.map((soc, idx) => (
                    <div
                      key={soc.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center rounded-xl border border-border bg-background/60 p-3"
                    >
                      <select
                        value={soc.platform}
                        onChange={(e) =>
                          updateSocial(idx, {
                            platform: e.target.value as SocialLinkItem["platform"],
                          })
                        }
                        className="md:col-span-3 h-9 rounded-lg border border-border bg-background px-2.5 text-xs"
                      >
                        <option value="facebook">Facebook</option>
                        <option value="instagram">Instagram</option>
                        <option value="linkedin">LinkedIn</option>
                        <option value="email">Email</option>
                        <option value="github">GitHub</option>
                        <option value="twitter">Twitter / X</option>
                        <option value="website">Website</option>
                      </select>
                      <Input
                        value={soc.label}
                        onChange={(e) => updateSocial(idx, { label: e.target.value })}
                        placeholder="Label"
                        className="md:col-span-3 h-9 rounded-lg bg-background"
                      />
                      <Input
                        value={soc.href}
                        onChange={(e) => updateSocial(idx, { href: e.target.value })}
                        placeholder="https://..."
                        className="md:col-span-5 h-9 rounded-lg bg-background"
                      />
                      <div className="md:col-span-1 flex justify-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => removeSocial(idx)}
                          aria-label="Remove social link"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* MARQUEE RIBBON TAB */}
          {activeTab === "ribbon" && (
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-semibold">Moving Marquee Ribbon</h2>
                  <p className="text-xs text-muted-foreground">
                    Control visibility, scroll speed, and every text item on the ticker strip.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => updateRibbon({ visible: !settings.ribbon.visible })}
                  className="rounded-full gap-1.5"
                >
                  {settings.ribbon.visible ? (
                    <>
                      <Eye className="h-3.5 w-3.5 text-primary" /> Visible
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hidden
                    </>
                  )}
                </Button>
              </div>

              <div className="max-w-xs space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Loop Duration (seconds — lower is faster)
                </label>
                <Input
                  type="number"
                  min={8}
                  max={60}
                  value={settings.ribbon.speedSeconds}
                  onChange={(e) =>
                    updateRibbon({ speedSeconds: Math.max(8, Number(e.target.value) || 24) })
                  }
                  className="bg-background rounded-xl h-10"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground block">
                  Ribbon Items
                </label>
                <div className="space-y-2">
                  {settings.ribbon.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={item}
                        onChange={(e) => {
                          const next = [...settings.ribbon.items]
                          next[idx] = e.target.value
                          updateRibbon({ items: next })
                        }}
                        className="bg-background rounded-xl h-9"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-destructive shrink-0"
                        onClick={() =>
                          updateRibbon({
                            items: settings.ribbon.items.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Delete ribbon item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-2">
                  <Input
                    value={newRibbonItem}
                    onChange={(e) => setNewRibbonItem(e.target.value)}
                    placeholder="Add new ticker highlight..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newRibbonItem.trim()) {
                        e.preventDefault()
                        updateRibbon({ items: [...settings.ribbon.items, newRibbonItem.trim()] })
                        setNewRibbonItem("")
                      }
                    }}
                    className="bg-background rounded-xl h-10"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      if (!newRibbonItem.trim()) return
                      updateRibbon({ items: [...settings.ribbon.items, newRibbonItem.trim()] })
                      setNewRibbonItem("")
                    }}
                    className="rounded-xl gap-1.5"
                  >
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* RESEARCH & 3D TERRAIN TAB */}
          {activeTab === "research" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-base font-semibold">Research Interests Section</h2>
                    <p className="text-xs text-muted-foreground">
                      Edit or hide the Research Interests block on the homepage.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => updateResearch({ visible: !settings.research.visible })}
                    className="rounded-full gap-1.5"
                  >
                    {settings.research.visible ? (
                      <>
                        <Eye className="h-3.5 w-3.5 text-primary" /> Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Hidden
                      </>
                    )}
                  </Button>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Eyebrow</label>
                    <Input
                      value={settings.research.eyebrow}
                      onChange={(e) => updateResearch({ eyebrow: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground">Heading</label>
                    <Input
                      value={settings.research.heading}
                      onChange={(e) => updateResearch({ heading: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Description</label>
                  <Textarea
                    value={settings.research.description}
                    onChange={(e) => updateResearch({ description: e.target.value })}
                    rows={3}
                    className="bg-background rounded-xl"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">CTA Label</label>
                    <Input
                      value={settings.research.ctaLabel}
                      onChange={(e) => updateResearch({ ctaLabel: e.target.value })}
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">CTA Link</label>
                    <Input
                      value={settings.research.ctaHref}
                      onChange={(e) => updateResearch({ ctaHref: e.target.value })}
                      placeholder="mailto:paudelg97@gmail.com"
                      className="bg-background rounded-xl h-10"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-base font-semibold">3D Nepal Satellite Terrain</h2>
                    <p className="text-xs text-muted-foreground">
                      Control the Three.js real SRTM / Esri satellite backdrop and Trek Explorer default layer.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => updateTerrain({ heroEnabled: !settings.terrain.heroEnabled })}
                    className="rounded-full gap-1.5"
                  >
                    {settings.terrain.heroEnabled ? (
                      <>
                        <Eye className="h-3.5 w-3.5 text-primary" /> 3D Backdrop On
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> 3D Backdrop Off
                      </>
                    )}
                  </Button>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground block">
                      Hero 3D Terrain Style
                    </label>
                    <div className="flex gap-2">
                      {(["satellite", "topo"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateTerrain({ heroMode: m })}
                          className={`rounded-full px-4 py-1.5 text-xs font-medium border capitalize cursor-pointer ${
                            settings.terrain.heroMode === m
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-background text-muted-foreground border-border hover:text-foreground"
                          }`}
                        >
                          {m === "satellite" ? "Bright Satellite" : "Topographic Contours"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground block">
                      Trek Explorer Default View
                    </label>
                    <div className="flex gap-2">
                      {(["satellite", "topo"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateTerrain({ explorerDefaultMode: m })}
                          className={`rounded-full px-4 py-1.5 text-xs font-medium border capitalize cursor-pointer ${
                            settings.terrain.explorerDefaultMode === m
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-background text-muted-foreground border-border hover:text-foreground"
                          }`}
                        >
                          {m === "satellite" ? "Satellite" : "Topo"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ABOUT TAB */}
          {activeTab === "about" && (
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
              <h2 className="font-display text-base font-semibold">About Me Showcase</h2>

              <ImageUploadField
                label="About Portrait Image"
                value={settings.about.portraitUrl}
                onChange={(url) => updateAbout({ portraitUrl: url })}
              />

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Eyebrow</label>
                  <Input
                    value={settings.about.eyebrow}
                    onChange={(e) => updateAbout({ eyebrow: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Heading Prefix
                  </label>
                  <Input
                    value={settings.about.headingPrefix}
                    onChange={(e) => updateAbout({ headingPrefix: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Highlighted Name
                  </label>
                  <Input
                    value={settings.about.headingHighlight}
                    onChange={(e) => updateAbout({ headingHighlight: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Primary Bio</label>
                <Textarea
                  value={settings.about.description}
                  onChange={(e) => updateAbout({ description: e.target.value })}
                  rows={4}
                  className="bg-background rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Second Paragraph
                </label>
                <Textarea
                  value={settings.about.secondaryParagraph}
                  onChange={(e) => updateAbout({ secondaryParagraph: e.target.value })}
                  rows={3}
                  className="bg-background rounded-xl"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Education Highlight
                  </label>
                  <Input
                    value={settings.about.educationNote}
                    onChange={(e) => updateAbout({ educationNote: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Trekking Highlight
                  </label>
                  <Input
                    value={settings.about.trekkingNote}
                    onChange={(e) => updateAbout({ trekkingNote: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Closing Quote</label>
                <Input
                  value={settings.about.closingQuote}
                  onChange={(e) => updateAbout({ closingQuote: e.target.value })}
                  className="bg-background rounded-xl h-10"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Resume Button Label
                  </label>
                  <Input
                    value={settings.about.resumeButtonLabel}
                    onChange={(e) => updateAbout({ resumeButtonLabel: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Resume Button Link
                  </label>
                  <Input
                    value={settings.about.resumeButtonHref}
                    onChange={(e) => updateAbout({ resumeButtonHref: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Handwritten Signature
                  </label>
                  <Input
                    value={settings.about.signature}
                    onChange={(e) => updateAbout({ signature: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION HEADINGS & VISIBILITY TAB */}
          {activeTab === "visibility" && (
            <div className="space-y-4">
              {(
                [
                  { key: "hero", label: "Hero Section", hasHeadings: false },
                  { key: "about", label: "About Me Section", hasHeadings: false },
                  { key: "contact", label: "Contact Section", hasHeadings: false },
                  { key: "experience", label: "Experience Accordion", hasHeadings: true },
                  { key: "projects", label: "Projects Section", hasHeadings: true },
                  { key: "treks", label: "Trekking Portfolio Section", hasHeadings: true },
                  { key: "resume", label: "Education & Skills Section", hasHeadings: true },
                  { key: "stories", label: "Latest Stories Section", hasHeadings: true },
                ] as const
              ).map((sec) => {
                const current = settings.sections[sec.key] as any
                return (
                  <div
                    key={sec.key}
                    className="rounded-2xl border border-border bg-card p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="font-display text-sm font-semibold">{sec.label}</h3>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setSettings((prev) => ({
                            ...prev,
                            sections: {
                              ...prev.sections,
                              [sec.key]: { ...current, visible: !current.visible },
                            },
                          }))
                        }
                        className="rounded-full gap-1.5"
                      >
                        {current.visible ? (
                          <>
                            <Eye className="h-3.5 w-3.5 text-primary" /> Visible
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Hidden
                          </>
                        )}
                      </Button>
                    </div>

                    {sec.hasHeadings && (
                      <div className="grid sm:grid-cols-3 gap-3">
                        <Input
                          value={current.eyebrow || ""}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                [sec.key]: { ...current, eyebrow: e.target.value },
                              },
                            }))
                          }
                          placeholder="Eyebrow"
                          className="bg-background rounded-xl h-9 text-sm"
                        />
                        <Input
                          value={current.headingPrefix || ""}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                [sec.key]: { ...current, headingPrefix: e.target.value },
                              },
                            }))
                          }
                          placeholder="Heading prefix"
                          className="bg-background rounded-xl h-9 text-sm"
                        />
                        <Input
                          value={current.headingHighlight || ""}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                [sec.key]: { ...current, headingHighlight: e.target.value },
                              },
                            }))
                          }
                          placeholder="Highlighted word"
                          className="bg-background rounded-xl h-9 text-sm"
                        />
                        {current.subtitle !== undefined && (
                          <Input
                            value={current.subtitle || ""}
                            onChange={(e) =>
                              setSettings((prev) => ({
                                ...prev,
                                sections: {
                                  ...prev.sections,
                                  [sec.key]: { ...current, subtitle: e.target.value },
                                },
                              }))
                            }
                            placeholder="Section subtitle"
                            className="sm:col-span-3 bg-background rounded-xl h-9 text-sm"
                          />
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* CONTACT & FOOTER TAB */}
          {activeTab === "contact" && (
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
              <h2 className="font-display text-base font-semibold">Contact &amp; Footer</h2>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Eyebrow</label>
                  <Input
                    value={settings.contact.eyebrow}
                    onChange={(e) => updateContact({ eyebrow: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Heading Prefix
                  </label>
                  <Input
                    value={settings.contact.headingPrefix}
                    onChange={(e) => updateContact({ headingPrefix: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Heading Highlight
                  </label>
                  <Input
                    value={settings.contact.headingHighlight}
                    onChange={(e) => updateContact({ headingHighlight: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Description</label>
                <Textarea
                  value={settings.contact.description}
                  onChange={(e) => updateContact({ description: e.target.value })}
                  rows={2}
                  className="bg-background rounded-xl"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Email</label>
                  <Input
                    value={settings.contact.email}
                    onChange={(e) => updateContact({ email: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Phone</label>
                  <Input
                    value={settings.contact.phone}
                    onChange={(e) => updateContact({ phone: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Location</label>
                  <Input
                    value={settings.contact.location}
                    onChange={(e) => updateContact({ location: e.target.value })}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-border max-w-md space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Footer Copyright Name
                </label>
                <Input
                  value={settings.footer.copyrightName}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, copyrightName: e.target.value },
                    }))
                  }
                  className="bg-background rounded-xl h-10"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  )
}
