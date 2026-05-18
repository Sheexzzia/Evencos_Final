import { NextResponse } from "next/server"
import { authenticateUser } from "@/lib/store"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()
    const user = await authenticateUser(email, password)
    if (!user) {
      return NextResponse.json(
        { error: "Credenciales incorrectas" },
        { status: 401 }
      )
    }
    const { password: _, ...safeUser } = user
    return NextResponse.json({ user: safeUser })
  } catch {
    return NextResponse.json({ error: "Error en login" }, { status: 400 })
  }
}
