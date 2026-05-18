import { NextResponse } from "next/server"
import { getEventById, updateEvent, deleteEvent } from "@/lib/store"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const event = await getEventById(id)
  if (!event) {
    return NextResponse.json({ error: "Evento no encontrado" }, { status: 404 })
  }
  return NextResponse.json(event)
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await request.json()
    const event = await updateEvent(id, data)
    if (!event) {
      return NextResponse.json({ error: "Evento no encontrado" }, { status: 404 })
    }
    return NextResponse.json(event)
  } catch {
    return NextResponse.json({ error: "Error al actualizar evento" }, { status: 400 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const success = await deleteEvent(id)
  if (!success) {
    return NextResponse.json({ error: "Evento no encontrado" }, { status: 404 })
  }
  return NextResponse.json({ success: true })
}
