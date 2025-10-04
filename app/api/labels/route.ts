import { NextResponse } from "next/server"
import { listLabels } from "@/lib/server/data"

export async function GET() {
  return NextResponse.json(listLabels())
}
