"use client"

import type React from "react"
import { useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Upload, X, Loader2 } from "lucide-react"

interface ImageUploadFieldProps {
  label: string
  value: string
  onChange: (url: string) => void
  placeholder?: string
  helper?: string
  previewShape?: "square" | "circle" | "wide"
}

export function ImageUploadField({
  label,
  value,
  onChange,
  placeholder = "/images/... or https://...",
  helper,
  previewShape = "square",
}: ImageUploadFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError("")
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (res.ok && data.url) {
        onChange(data.url)
      } else {
        setError(data.error || "Upload failed")
      }
    } catch {
      setError("Network error while uploading")
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  const previewClass =
    previewShape === "circle"
      ? "h-14 w-14 rounded-full object-cover"
      : previewShape === "wide"
        ? "h-24 w-40 rounded-xl object-cover"
        : "h-16 w-16 rounded-xl object-cover"

  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-muted-foreground block">{label}</label>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {value && (
          <div className="relative shrink-0">
            <img
              src={value}
              alt={label}
              className={`${previewClass} border border-border bg-muted`}
            />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow"
              aria-label="Clear image"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        <div className="flex-1 flex gap-2">
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="bg-background border-border h-10 rounded-xl text-sm"
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            onChange={handleFile}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="rounded-xl shrink-0 gap-1.5"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>{uploading ? "Uploading" : "Upload"}</span>
          </Button>
        </div>
      </div>

      {helper && <p className="text-[11px] text-muted-foreground">{helper}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
