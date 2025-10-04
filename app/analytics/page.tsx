"use client"

import { useMemo } from "react"
import { useImages } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsiveContainer, LineChart, CartesianGrid, Line, XAxis, YAxis, Tooltip, BarChart, Bar } from "recharts"

export default function AnalyticsPage() {
  // Fetch many (best-effort). In production, replace with dedicated analytics API.
  const { data } = useImages({ limit: 500, offset: 0 })

  const { byDay, compliance } = useMemo(() => {
    const items = data?.items ?? []
    const dayMap = new Map<string, number>()
    let compliant = 0
    for (const it of items) {
      const d = new Date(it.createdAt)
      const key = d.toISOString().slice(0, 10)
      dayMap.set(key, (dayMap.get(key) || 0) + 1)
      const hasHelmet = it.labels.includes("helmet")
      const hasVest = it.labels.includes("vest")
      if (hasHelmet && hasVest) compliant++
    }
    const byDayArr = Array.from(dayMap.entries())
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .map(([date, count]) => ({ date, count }))
    const total = items.length || 1
    const compliance = Math.round((compliant / total) * 100)
    return { byDay: byDayArr, compliance }
  }, [data])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-pretty text-3xl font-semibold">Analytics</h1>
        <p className="mt-1 text-muted-foreground">Trends over time and PPE compliance rates.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Uploads by Day</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={byDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="currentColor" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>PPE Compliance</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: "Compliance", value: compliance }]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="value" fill="currentColor" />
              </BarChart>
            </ResponsiveContainer>
            <p className="mt-2 text-sm text-muted-foreground">Images with both helmet and vest detected.</p>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
