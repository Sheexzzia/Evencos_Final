"use client"

import { useState, useMemo } from "react"
import { useApp } from "@/lib/app-context"
import { EventCard } from "@/components/event-card"
import { EventDetailModal } from "@/components/event-detail-modal"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, CalendarDays, Sparkles } from "lucide-react"
import type { EventData, EventCategory } from "@/lib/database-schema"
import { EVENT_CATEGORIES } from "@/lib/database-schema"
import Link from "next/link"

export function HomePage() {
  const { events, auth } = useApp()
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | "all">("all")
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null)

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        event.title.toLowerCase().includes(search.toLowerCase()) ||
        event.description.toLowerCase().includes(search.toLowerCase()) ||
        event.locationName.toLowerCase().includes(search.toLowerCase())
      const matchesCategory =
        selectedCategory === "all" || event.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }, [events, search, selectedCategory])

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--primary)_0%,transparent_50%)] opacity-[0.04]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Descubre eventos increibles
            </div>
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground lg:text-5xl">
              Encuentra tu proximo
              <span className="text-primary"> evento</span>
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground lg:text-lg">
              Explora eventos cerca de ti, conecta con personas increibles y vive experiencias que recordaras siempre.
            </p>

            {/* Search Bar */}
            <div className="mt-8 flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar eventos, lugares..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-12 pl-10 text-sm"
                />
              </div>
              {!auth.isAuthenticated && (
                <Link href="/registro">
                  <Button size="lg" className="hidden h-12 sm:flex">
                    Comenzar
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Categories + Events */}
      <section className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
        {/* Category Filters */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={selectedCategory === "all" ? "default" : "outline"}
            onClick={() => setSelectedCategory("all")}
            className="rounded-full"
          >
            Todos
          </Button>
          {EVENT_CATEGORIES.map((cat) => (
            <Button
              key={cat.value}
              size="sm"
              variant={selectedCategory === cat.value ? "default" : "outline"}
              onClick={() => setSelectedCategory(cat.value)}
              className="rounded-full"
            >
              {cat.label}
            </Button>
          ))}
        </div>

        {/* Events count */}
        <div className="mb-6 flex items-center gap-3">
          <CalendarDays className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold text-foreground">
            Eventos disponibles
          </h2>
          <Badge variant="secondary" className="text-xs">
            {filteredEvents.length}
          </Badge>
        </div>

        {/* Events Grid */}
        {filteredEvents.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => setSelectedEvent(event)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
            <CalendarDays className="mb-4 h-12 w-12 text-muted-foreground/40" />
            <h3 className="mb-2 text-lg font-semibold text-foreground">
              No se encontraron eventos
            </h3>
            <p className="mb-6 max-w-md text-sm text-muted-foreground">
              No hay eventos que coincidan con tu busqueda. Intenta con otros terminos o crea tu propio evento.
            </p>
            <Link href="/crear">
              <Button>Crear un Evento</Button>
            </Link>
          </div>
        )}
      </section>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  )
}
