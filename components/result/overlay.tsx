"use client"

import { useEffect, useRef, useState } from "react"
import type { Detection } from "@/lib/server/data"

type Props = {
  src: string
  detections: Detection[]
}

export function OverlayViewer({ src, detections }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null)

  useEffect(() => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => setNatural({ w: img.naturalWidth, h: img.naturalHeight })
    img.src = src
  }, [src])

  return (
    <div ref={containerRef} className="relative">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src || "/placeholder.svg"}
        alt="Detected"
        className="max-h-[70vh] w-full rounded-md object-contain bg-background"
      />
      {natural && (
        <div className="pointer-events-none absolute inset-0">
          {/* Boxes expressed as percentages to match normalized coords */}
          {detections.map((d, i) => {
            const left = `${d.box.x * 100}%`
            const top = `${d.box.y * 100}%`
            const width = `${d.box.w * 100}%`
            const height = `${d.box.h * 100}%`
            const color = d.label === "helmet" ? "ring-chart-2" : "ring-chart-5"
            const bg = d.label === "helmet" ? "bg-chart-2/20" : "bg-chart-5/20"
            return (
              <div
                key={i}
                className={`absolute ${bg} ${color} ring-2 rounded-md`}
                style={{ left, top, width, height }}
                aria-label={`${d.label} (${Math.round(d.score * 100)}%)`}
              >
                <div className="absolute -top-6 left-0 rounded-md bg-background/90 px-1.5 py-0.5 text-xs shadow">
                  {d.label} • {Math.round(d.score * 100)}%
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
