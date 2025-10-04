type Box = { x: number; y: number; w: number; h: number } // normalized [0..1]
export type Detection = { label: "helmet" | "vest"; score: number; box: Box }
export type ImageRecord = {
  id: string
  createdAt: string // ISO string
  fileName: string
  mimeType: string
  size: number
  dataUrl: string // base64 data URL for preview
  detections: Detection[]
  detections_hash: string
  labels: string[] // unique labels from detections
}

const images = new Map<string, ImageRecord>()
const contentHashToId = new Map<string, string>()
const labelsSet = new Set<string>(["helmet", "vest"])

// Simple global rate limiter: 30 uploads / minute
const uploadTimestamps: number[] = []
const UPLOADS_PER_MINUTE = 30
const ONE_MINUTE = 60_000

function pruneOldUploads(now = Date.now()) {
  while (uploadTimestamps.length && now - uploadTimestamps[0] > ONE_MINUTE) {
    uploadTimestamps.shift()
  }
}
export function checkAndConsumeUploadLimit(): boolean {
  const now = Date.now()
  pruneOldUploads(now)
  if (uploadTimestamps.length >= UPLOADS_PER_MINUTE) return false
  uploadTimestamps.push(now)
  return true
}

// Hashing helpers
async function sha256Hex(buf: ArrayBuffer): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", buf)
  const bytes = Array.from(new Uint8Array(hash))
  return bytes.map((b) => b.toString(16).padStart(2, "0")).join("")
}

async function sha256HexString(input: string): Promise<string> {
  const enc = new TextEncoder()
  return sha256Hex(enc.encode(input))
}

// Deterministic PRNG from hash (xorshift32-like on 32-bit seed)
function seedFromHash(hash: string) {
  // Take first 8 hex chars into a 32-bit int
  return Number.parseInt(hash.slice(0, 8), 16) >>> 0
}
function makePRNG(seed: number) {
  let s = seed || 123456789
  return () => {
    // xorshift32
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    // normalize to [0,1)
    return (s >>> 0) / 0xffffffff
  }
}

// Fake PPE detector that returns normalized boxes deterministically from content hash
async function fakeDetect(contentHash: string): Promise<Detection[]> {
  const prng = makePRNG(seedFromHash(contentHash))
  // Decide presence probabilities
  const hasHelmet = prng() > 0.25 // 75% chance
  const hasVest = prng() > 0.35 // 65% chance

  const dets: Detection[] = []
  if (hasHelmet) {
    const x = Math.min(0.8, prng() * 0.7)
    const y = Math.min(0.3, prng() * 0.25)
    const w = 0.15 + prng() * 0.15
    const h = 0.12 + prng() * 0.1
    dets.push({ label: "helmet", score: 0.7 + prng() * 0.3, box: { x, y, w, h } })
  }
  if (hasVest) {
    const x = Math.min(0.7, prng() * 0.6)
    const y = Math.min(0.8, 0.3 + prng() * 0.5)
    const w = 0.2 + prng() * 0.25
    const h = 0.25 + prng() * 0.3
    dets.push({ label: "vest", score: 0.7 + prng() * 0.3, box: { x, y, w, h } })
  }
  return dets
}

// Cross-environment base64 helper (Buffer fallback)
function toBase64(bytes: Uint8Array): string {
  const g: any = globalThis as any
  if (g.Buffer && typeof g.Buffer.from === "function") {
    return g.Buffer.from(bytes).toString("base64")
  }
  // Fallback for environments without Buffer (e.g., some edge-like runtimes)
  let binary = ""
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  // btoa exists in browsers; guard usage
  if (typeof btoa !== "undefined") {
    return btoa(binary)
  }
  // As a last resort, return raw binary (won't be a valid data URL but avoids crashing)
  return binary
}

async function fileToDataUrl(file: File): Promise<string> {
  const arrayBuf = await file.arrayBuffer()
  const base64 = toBase64(new Uint8Array(arrayBuf))
  return `data:${file.type};base64,${base64}`
}

export type ListQuery = {
  limit?: number
  offset?: number
  label?: string
  from?: string // ISO
  to?: string // ISO
}

export async function addOrGetImageByContent(file: File): Promise<ImageRecord> {
  const buf = await file.arrayBuffer()
  const contentHash = await sha256Hex(buf)

  // Duplicate: return existing
  const existingId = contentHashToId.get(contentHash)
  if (existingId) {
    const existing = images.get(existingId)!
    return existing
  }

  const dataUrl = await fileToDataUrl(file)
  const detections = await fakeDetect(contentHash)
  const detections_hash = await sha256HexString(JSON.stringify(detections))
  const labels = Array.from(new Set(detections.map((d) => d.label)))
  labels.forEach((l) => labelsSet.add(l))

  const rec: ImageRecord = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    fileName: file.name || "upload",
    mimeType: file.type || "application/octet-stream",
    size: file.size || 0,
    dataUrl,
    detections,
    detections_hash,
    labels,
  }
  images.set(rec.id, rec)
  contentHashToId.set(contentHash, rec.id)
  return rec
}

export function getImage(id: string): ImageRecord | undefined {
  return images.get(id)
}

export function deleteImage(id: string): boolean {
  // Also remove contentHash mapping if we want (we don't store reverse map here).
  return images.delete(id)
}

export function listLabels(): string[] {
  return Array.from(labelsSet).sort()
}

export function listImages(query: ListQuery): { total: number; items: ImageRecord[] } {
  const { limit = 20, offset = 0, label, from, to } = query
  const fromDate = from ? Date.parse(from) : undefined
  const toDate = to ? Date.parse(to) : undefined

  let arr = Array.from(images.values()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))

  // Ignore sentinel "all" label to avoid filtering everything
  if (label && label !== "all") arr = arr.filter((r) => r.labels.includes(label as any))
  if (fromDate) arr = arr.filter((r) => Date.parse(r.createdAt) >= fromDate)
  if (toDate) arr = arr.filter((r) => Date.parse(r.createdAt) <= toDate)

  const total = arr.length
  const items = arr.slice(offset, offset + limit)
  return { total, items }
}
