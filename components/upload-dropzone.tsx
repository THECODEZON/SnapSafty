"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { motion } from "framer-motion"
import { Upload, X } from "lucide-react"

export function UploadDropzone() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const onSelect = useCallback((f: File) => {
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setError(null)
  }, [])

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      const f = e.dataTransfer.files?.[0]
      if (f) onSelect(f)
    },
    [onSelect],
  )

  const onInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0]
      if (f) onSelect(f)
    },
    [onSelect],
  )

  function clearSelection() {
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    setFile(null)
  }

  async function handleUpload() {
    try {
      if (!file) return
      setLoading(true)
      setError(null)
      const form = new FormData()
      form.append("file", file)
      const res = await fetch("/api/images", { method: "POST", body: form })
      if (!res.ok) {
        setError(await res.text())
        setLoading(false)
        return
      }
      const json = await res.json()
      router.push(`/result/${json.id}`)
    } catch (err: any) {
      setError(err?.message || "Upload failed")
      setLoading(false)
    }
  }

  return (
    <Card className="mx-auto max-w-3xl">
      <CardHeader>
        <CardTitle className="text-balance">Upload Image</CardTitle>
        <CardDescription>Drag and drop a photo or select a file to detect PPE.</CardDescription>
      </CardHeader>
      <CardContent>
        <motion.div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed bg-card p-8 transition-colors hover:bg-accent"
          whileHover={{ scale: 1.01 }}
          onClick={() => document.getElementById("file-input")?.click()}
          role="button"
          aria-label="Choose file"
        >
          <div className="flex flex-col items-center gap-2 text-center">
            <Upload className="h-8 w-8 opacity-80" />
            <p className="text-sm text-muted-foreground">Drag & drop your image here, or click to browse</p>
            <input id="file-input" type="file" accept="image/*" onChange={onInput} className="hidden" />
          </div>
        </motion.div>

        {preview && (
          <motion.div
            className="mt-6 overflow-hidden rounded-lg border"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-between border-b bg-muted/50 px-3 py-2">
              <span className="text-sm text-muted-foreground truncate">{file?.name}</span>
              <Button variant="ghost" size="icon" onClick={clearSelection} aria-label="Clear selection">
                <X className="h-4 w-4" />
              </Button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview || "/placeholder.svg"}
              alt="Selected preview"
              className="max-h-[420px] w-full object-contain bg-background"
            />
          </motion.div>
        )}

        <div className="mt-6 flex items-center gap-3">
          <Button onClick={handleUpload} disabled={!file || loading} className="min-w-24">
            {loading ? "Uploading..." : "Upload"}
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      </CardContent>
    </Card>
  )
}
