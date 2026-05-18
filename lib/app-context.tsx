"use client"

import React, { createContext, useContext, useState, useCallback, useEffect } from "react"
import type { User, EventData, EventCategory } from "@/lib/database-schema"

interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

interface AppContextType {
  auth: AuthState
  events: EventData[]
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => void
  addEvent: (data: Omit<EventData, "id" | "createdAt" | "updatedAt">) => Promise<EventData>
  editEvent: (id: string, data: Partial<EventData>) => Promise<EventData | null>
  removeEvent: (id: string) => Promise<boolean>
  getUserEvents: () => EventData[]
  refreshEvents: () => Promise<void>
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({ user: null, isAuthenticated: false })
  const [events, setEvents] = useState<EventData[]>([])

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/events")
      if (res.ok) {
        const data = await res.json()
        setEvents(data)
      }
    } catch {
      // silent fail
    }
  }, [])

  useEffect(() => {
    fetchEvents()
    // Check for stored session
    const stored = sessionStorage.getItem("auth_user")
    if (stored) {
      try {
        const user = JSON.parse(stored) as User
        setAuth({ user, isAuthenticated: true })
      } catch {
        // invalid stored data
      }
    }
  }, [fetchEvents])

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      if (res.ok) {
        const { user } = await res.json()
        setAuth({ user, isAuthenticated: true })
        sessionStorage.setItem("auth_user", JSON.stringify(user))
        return true
      }
      return false
    } catch {
      return false
    }
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      })
      if (res.ok) {
        const { user } = await res.json()
        setAuth({ user, isAuthenticated: true })
        sessionStorage.setItem("auth_user", JSON.stringify(user))
        return true
      }
      return false
    } catch {
      return false
    }
  }, [])

  const logout = useCallback(() => {
    setAuth({ user: null, isAuthenticated: false })
    sessionStorage.removeItem("auth_user")
  }, [])

  const addEvent = useCallback(
    async (data: Omit<EventData, "id" | "createdAt" | "updatedAt">) => {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const newEvent = await res.json()
      setEvents((prev) => [...prev, newEvent])
      return newEvent
    },
    []
  )

  const editEvent = useCallback(async (id: string, data: Partial<EventData>) => {
    const res = await fetch(`/api/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (res.ok) {
      const updated = await res.json()
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)))
      return updated
    }
    return null
  }, [])

  const removeEvent = useCallback(async (id: string) => {
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" })
    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e.id !== id))
      return true
    }
    return false
  }, [])

  const getUserEvents = useCallback(() => {
    if (!auth.user) return []
    return events.filter((e) => e.organizerId === auth.user!.id)
  }, [auth.user, events])

  const refreshEvents = fetchEvents

  return (
    <AppContext.Provider
      value={{
        auth,
        events,
        login,
        register,
        logout,
        addEvent,
        editEvent,
        removeEvent,
        getUserEvents,
        refreshEvents,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}
