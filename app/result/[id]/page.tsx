"use client"

import { useParams, useRouter } from "next/navigation"
import { useImage } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { OverlayViewer } from "@/components/result/overlay"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft } from "lucide-react"

export default function ResultPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { data, error, isLoading } = useImage(params?.id)

  if (isLoading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-4 h-[60vh] w-full" />
      </main>
    )
  }
  if (error || !data) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-destructive">Failed to load result.</p>
        <Button className="mt-4" onClick={() => router.push("/history")}>
          Back to History
        </Button>
      </main>
    )
  }

  const detectionsJson = JSON.stringify(
    { id: data.id, detections_hash: data.detections_hash, detections: data.detections },
    null,
    2,
  )

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-pretty text-3xl font-semibold">Result</h1>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Image & Overlay</CardTitle>
        </CardHeader>
        <CardContent>
          <OverlayViewer src={data.dataUrl} detections={data.detections} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">JSON Detections</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="max-h-[40vh] overflow-auto rounded-md bg-muted p-3 text-xs">{detectionsJson}</pre>
        </CardContent>
      </Card>
    </main>
  )
}
