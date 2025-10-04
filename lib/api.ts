import useSWR from "swr"
import type { ImageRecord } from "@/lib/server/data"

export type ApiImage = ImageRecord

export type ImagesResponse = {
  total: number
  items: ApiImage[]
}

export const fetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export function useLabels() {
  return useSWR<string[]>("/api/labels", fetcher)
}

export function useImages(query: {
  limit?: number
  offset?: number
  label?: string
  from?: string
  to?: string
}) {
  const params = new URLSearchParams()
  if (query.limit != null) params.set("limit", String(query.limit))
  if (query.offset != null) params.set("offset", String(query.offset))
  if (query.label) params.set("label", query.label)
  if (query.from) params.set("from", query.from)
  if (query.to) params.set("to", query.to)
  const key = `/api/images?${params.toString()}`
  return useSWR<ImagesResponse>(key, fetcher, { keepPreviousData: true })
}

export function useImage(id?: string) {
  const key = id ? `/api/images/${id}` : null
  return useSWR<ApiImage>(key, fetcher)
}
