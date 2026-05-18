import { NextResponse } from "next/server"
import { createUser, getUserByEmail } from "@/lib/store"

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json()

    const existing = await getUserByEmail(email)
    if (existing) {
      return NextResponse.json(
        { error: "El email ya esta registrado" },
        { status: 409 }
      )
    }

    const user = await createUser({ name, email, password })
    const { password: _, ...safeUser } = user
    return NextResponse.json({ user: safeUser }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Error en registro" }, { status: 400 })
  }
}
