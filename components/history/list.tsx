"use client"

import Link from "next/link"
import { useState, useMemo, useCallback } from "react"
import { useImages } from "@/lib/api"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { HistoryFilters } from "./filters"

export function HistoryList() {
  const [filters, setFilters] = useState<HistoryFilters>({})
  const [page, setPage] = useState(0)
  const PAGE_SIZE = 12
  const { data, error, isLoading } = useImages({
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
    label: filters.label && filters.label !== "all" ? filters.label : undefined,
    from: filters.from,
    to: filters.to,
  })

  const totalPages = useMemo(() => (data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1), [data])

  const handleFiltersChange = useCallback(
    (f: HistoryFilters) => {
      setPage(0)
      setFilters(f)
    },
    [setPage, setFilters],
  )

  return (
    <div className="space-y-6">
      <HistoryFilters
        // pass stable callback instead of inline function
        onChange={handleFiltersChange}
      />

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      )}

      {error && (
        <Card>
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive">{String(error.message || error)}</p>
          </CardContent>
        </Card>
      )}

      {data && data.items.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Nothing here yet</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Upload images to see your detection history.</p>
          </CardContent>
        </Card>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.dataUrl || "/placeholder.svg"}
                  alt={item.fileName}
                  className="h-48 w-full object-cover"
                />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{item.fileName}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground">{new Date(item.createdAt).toLocaleString()}</p>
                  <p className="mt-1 text-sm">Labels: {item.labels.length ? item.labels.join(", ") : "None"}</p>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Link href={`/result/${item.id}`}>
                    <Button size="sm">View</Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {page + 1} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                Previous
              </Button>
              <Button variant="outline" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
