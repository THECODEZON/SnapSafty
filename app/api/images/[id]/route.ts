import { NextResponse } from "next/server"
import { deleteImage, getImage } from "@/lib/server/data"

type Params = { params: { id: string } }

export async function GET(_req: Request, { params }: Params) {
  const img = getImage(params.id)
  if (!img) return new NextResponse("Not found", { status: 404 })
  return NextResponse.json(img)
}

export async function DELETE(_req: Request, { params }: Params) {
  const ok = deleteImage(params.id)
  if (!ok) return new NextResponse("Not found", { status: 404 })
  return NextResponse.json({ ok: true })
}
