import { NextResponse } from "next/server"
import { getAllEvents, createEvent } from "@/lib/store"

export async function GET() {
  const events = await getAllEvents()
  return NextResponse.json(events)
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const event = await createEvent(data)
    return NextResponse.json(event, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Error al crear evento" }, { status: 400 })
  }
}
