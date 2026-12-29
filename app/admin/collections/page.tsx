"use client"

import { useEffect, useState } from "react"
import { AdminShell } from "@/components/admin/admin-shell"
import { ImageUploadField } from "@/components/admin/image-upload-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Pencil, Trash2, X, Check, Loader2 } from "lucide-react"
import type { CollectionName } from "@/lib/cms-store"

interface FieldConfig {
  key: string
  label: string
  type: "text" | "textarea" | "checkbox" | "image" | "number"
  placeholder?: string
  required?: boolean
}

const COLLECTION_SCHEMAS: Record<
  CollectionName,
  {
    label: string
    titleKey: string
    subtitleKey?: string
    fields: FieldConfig[]
  }
> = {
  experience: {
    label: "Experience",
    titleKey: "title",
    subtitleKey: "company",
    fields: [
      { key: "title", label: "Role / Title", type: "text", required: true, placeholder: "CEO" },
      { key: "company", label: "Organization", type: "text", required: true, placeholder: "Aakar Academy" },
      { key: "location", label: "Location", type: "text", placeholder: "Chitwan, Nepal" },
      { key: "start_date", label: "Start Date", type: "text", placeholder: "Nov 2025" },
      { key: "end_date", label: "End Date", type: "text", placeholder: "Leave empty if current" },
      { key: "is_current", label: "Currently working here", type: "checkbox" },
      { key: "description", label: "Description", type: "textarea", placeholder: "What you built and led..." },
      { key: "sort_order", label: "Sort Order", type: "number", placeholder: "1" },
    ],
  },
  projects: {
    label: "Projects",
    titleKey: "title",
    subtitleKey: "category",
    fields: [
      { key: "title", label: "Project Title", type: "text", required: true },
      { key: "category", label: "Category", type: "text", placeholder: "Web Platform" },
      { key: "year", label: "Year", type: "text", placeholder: "2025" },
      { key: "status", label: "Status", type: "text", placeholder: "Live" },
      { key: "tech_stack", label: "Tech Stack (comma separated)", type: "text", placeholder: "Next.js, React, Tailwind CSS" },
      { key: "live_url", label: "Live URL", type: "text", placeholder: "https://..." },
      { key: "github_url", label: "GitHub URL (optional)", type: "text", placeholder: "https://github.com/..." },
      { key: "image_url", label: "Cover Image", type: "image" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "sort_order", label: "Sort Order", type: "number" },
    ],
  },
  treks: {
    label: "Treks",
    titleKey: "name",
    subtitleKey: "altitude",
    fields: [
      { key: "name", label: "Trek Name", type: "text", required: true, placeholder: "Annapurna Base Camp" },
      { key: "altitude", label: "Altitude", type: "text", placeholder: "4,130m" },
      { key: "location", label: "Region / Location", type: "text", placeholder: "Annapurna, Nepal" },
      { key: "duration", label: "Duration", type: "text", placeholder: "10 days" },
      { key: "difficulty", label: "Difficulty", type: "text", placeholder: "Moderate" },
      { key: "image_url", label: "Trek Photo", type: "image" },
      { key: "description", label: "Description / Story", type: "textarea" },
      { key: "sort_order", label: "Sort Order", type: "number" },
    ],
  },
  education: {
    label: "Education",
    titleKey: "degree",
    subtitleKey: "institution",
    fields: [
      { key: "degree", label: "Degree / Program", type: "text", required: true },
      { key: "institution", label: "Institution", type: "text", required: true },
      { key: "location", label: "Location", type: "text" },
      { key: "start_date", label: "Year / Period", type: "text", placeholder: "2024" },
      { key: "end_date", label: "End Year (optional)", type: "text" },
      { key: "sort_order", label: "Sort Order", type: "number" },
    ],
  },
  achievements: {
    label: "Achievements",
    titleKey: "title",
    subtitleKey: "description",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "date_achieved", label: "Date (optional)", type: "text" },
      { key: "sort_order", label: "Sort Order", type: "number" },
    ],
  },
  skills: {
    label: "Skills",
    titleKey: "name",
    subtitleKey: "category",
    fields: [
      { key: "name", label: "Skill Name", type: "text", required: true },
      {
        key: "category",
        label: "Category",
        type: "text",
        required: true,
        placeholder: "Trekking & Adventure",
      },
      { key: "proficiency", label: "Proficiency (0–100)", type: "number", placeholder: "85" },
      { key: "sort_order", label: "Sort Order", type: "number" },
    ],
  },
}

const COLLECTION_KEYS: CollectionName[] = [
  "experience",
  "projects",
  "treks",
  "education",
  "achievements",
  "skills",
]

export default function AdminCollectionsPage() {
  const [active, setActive] = useState<CollectionName>("experience")
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Record<string, any> | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const schema = COLLECTION_SCHEMAS[active]

  const fetchItems = async (table: CollectionName) => {
    setLoading(true)
    setEditing(null)
    setError("")
    try {
      const res = await fetch(`/api/admin/content?table=${table}`, { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setItems(Array.isArray(data.data) ? data.data : [])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems(active)
  }, [active])

  const startCreate = () => {
    const blank: Record<string, any> = {}
    schema.fields.forEach((f) => {
      blank[f.key] = f.type === "checkbox" ? false : f.type === "number" ? items.length + 1 : ""
    })
    setEditing(blank)
    setIsNew(true)
    setError("")
  }

  const startEdit = (item: any) => {
    setEditing({ ...item })
    setIsNew(false)
    setError("")
  }

  const handleSave = async () => {
    if (!editing) return
    setSaving(true)
    setError("")
    try {
      const method = isNew ? "POST" : "PUT"
      const res = await fetch("/api/admin/content", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table: active, ...editing }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to save item")
        return
      }
      await fetchItems(active)
    } catch {
      setError("Network error while saving")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this item permanently?")) return
    const res = await fetch(`/api/admin/content?table=${active}&id=${id}`, {
      method: "DELETE",
    })
    if (res.ok) {
      setItems((prev) => prev.filter((item) => Number(item.id) !== Number(id)))
      if (editing && Number(editing.id) === Number(id)) {
        setEditing(null)
      }
    }
  }

  return (
    <AdminShell
      title="Portfolio Items"
      subtitle="Add, edit, or delete Experience, Projects, Treks, Education, Achievements, and Skills"
      actions={
        <Button
          onClick={startCreate}
          className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
        >
          <Plus className="h-4 w-4" /> Add {schema.label.replace(/s$/, "")}
        </Button>
      }
    >
      {/* Collection Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {COLLECTION_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setActive(key)}
            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              active === key
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {COLLECTION_SCHEMAS[key].label}
          </button>
        ))}
      </div>

      {/* Inline Editor Drawer */}
      {editing && (
        <div className="mb-6 rounded-2xl border border-primary/40 bg-card p-6 space-y-4 shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">
              {isNew ? `New ${schema.label.replace(/s$/, "")}` : `Edit ${schema.label.replace(/s$/, "")}`}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}

          <div className="grid sm:grid-cols-2 gap-4">
            {schema.fields.map((field) => {
              if (field.type === "image") {
                return (
                  <div key={field.key} className="sm:col-span-2">
                    <ImageUploadField
                      label={field.label}
                      value={editing[field.key] || ""}
                      onChange={(url) =>
                        setEditing((prev) => ({ ...prev, [field.key]: url }))
                      }
                      previewShape="wide"
                    />
                  </div>
                )
              }

              if (field.type === "textarea") {
                return (
                  <div key={field.key} className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      {field.label}
                    </label>
                    <Textarea
                      value={editing[field.key] || ""}
                      onChange={(e) =>
                        setEditing((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      rows={3}
                      className="bg-background rounded-xl"
                    />
                  </div>
                )
              }

              if (field.type === "checkbox") {
                return (
                  <label
                    key={field.key}
                    className="flex items-center gap-2.5 text-sm text-foreground pt-4 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(editing[field.key])}
                      onChange={(e) =>
                        setEditing((prev) => ({ ...prev, [field.key]: e.target.checked }))
                      }
                      className="h-4 w-4 accent-primary"
                    />
                    <span>{field.label}</span>
                  </label>
                )
              }

              return (
                <div key={field.key} className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">{field.label}</label>
                  <Input
                    type={field.type === "number" ? "number" : "text"}
                    value={editing[field.key] ?? ""}
                    onChange={(e) =>
                      setEditing((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    placeholder={field.placeholder}
                    className="bg-background rounded-xl h-10"
                  />
                </div>
              )
            })}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditing(null)} className="rounded-full">
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              <span>{saving ? "Saving..." : "Save Item"}</span>
            </Button>
          </div>
        </div>
      )}

      {/* Items List */}
      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Loading {schema.label.toLowerCase()}...</div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-dashed border-border bg-card/40">
          <p className="text-sm text-muted-foreground mb-4">
            No {schema.label.toLowerCase()} added yet.
          </p>
          <Button variant="outline" onClick={startCreate} className="rounded-full gap-1.5">
            <Plus className="h-4 w-4" /> Add your first item
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item[schema.titleKey] || ""}
                    className="h-12 w-16 rounded-xl object-cover border border-border shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-medium text-sm sm:text-base text-foreground truncate">
                    {item[schema.titleKey]}
                  </p>
                  {schema.subtitleKey && item[schema.subtitleKey] && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {item[schema.subtitleKey]}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => startEdit(item)}
                  className="rounded-full gap-1.5 h-8 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(item.id)}
                  className="h-8 w-8 text-destructive hover:bg-destructive/10"
                  aria-label="Delete item"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  )
}
