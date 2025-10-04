import { NextResponse } from "next/server"
import { addOrGetImageByContent, checkAndConsumeUploadLimit, listImages } from "@/lib/server/data"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const limitRaw = searchParams.get("limit")
    const offsetRaw = searchParams.get("offset")
    const limit = Number.isFinite(Number(limitRaw)) ? Number(limitRaw) : 20
    const offset = Number.isFinite(Number(offsetRaw)) ? Number(offsetRaw) : 0
    const label = searchParams.get("label") || undefined
    const from = searchParams.get("from") || undefined
    const to = searchParams.get("to") || undefined

    const data = listImages({ limit, offset, label, from, to })
    return NextResponse.json(data)
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Unexpected error" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    if (!checkAndConsumeUploadLimit()) {
      return new NextResponse("Rate limit exceeded: 30 uploads per minute", { status: 429 })
    }

    const form = await req.formData()
    const file = form.get("file")
    if (!(file instanceof File)) {
      return new NextResponse("Missing file", { status: 400 })
    }

    const record = await addOrGetImageByContent(file)
    return NextResponse.json(record)
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Unexpected error" }, { status: 500 })
  }
}
