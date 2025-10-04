"use client"

import { useState, useEffect } from "react"
import { useLabels } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export type HistoryFilters = {
  label?: string
  from?: string
  to?: string
}

export function HistoryFilters({ onChange }: { onChange: (f: HistoryFilters) => void }) {
  const { data: labels } = useLabels()
  const [label, setLabel] = useState<string | undefined>("all") // Updated default value
  const [from, setFrom] = useState<string | undefined>()
  const [to, setTo] = useState<string | undefined>()

  useEffect(() => {
    onChange({ label, from, to })
  }, [label, from, to, onChange])

  function clear() {
    setLabel("all") // Updated default value
    setFrom(undefined)
    setTo(undefined)
  }

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end">
      <div className="flex-1">
        <label className="mb-1 block text-sm text-muted-foreground">Label</label>
        <Select value={label} onValueChange={(v) => setLabel(v)}>
          <SelectTrigger>
            <SelectValue placeholder="All labels" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem> {/* Updated value prop */}
            {labels?.map((l) => (
              <SelectItem key={l} value={l}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1">
        <label className="mb-1 block text-sm text-muted-foreground">From</label>
        <Input type="date" value={from || ""} onChange={(e) => setFrom(e.target.value || undefined)} />
      </div>
      <div className="flex-1">
        <label className="mb-1 block text-sm text-muted-foreground">To</label>
        <Input type="date" value={to || ""} onChange={(e) => setTo(e.target.value || undefined)} />
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={clear}>
          Clear
        </Button>
      </div>
    </div>
  )
}
