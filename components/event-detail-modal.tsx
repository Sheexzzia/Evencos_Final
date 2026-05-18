"use client"

import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  CalendarDays,
  MapPin,
  Users,
  Clock,
  DollarSign,
  X,
  ExternalLink,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { EventData } from "@/lib/database-schema"
import { CATEGORY_COLORS } from "@/lib/database-schema"
import { GoogleMapEmbed } from "@/components/google-map-embed"

interface EventDetailModalProps {
  event: EventData
  onClose: () => void
}

export function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  const formattedDate = format(new Date(event.date), "EEEE d 'de' MMMM, yyyy", {
    locale: es,
  })
  const formattedTime = format(new Date(event.date), "HH:mm", { locale: es })
  const endTime = event.endDate
    ? format(new Date(event.endDate), "HH:mm", { locale: es })
    : null
  const categoryColor =
    CATEGORY_COLORS[event.category] || "bg-secondary text-secondary-foreground"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
        onClick={onClose}
        role="button"
        tabIndex={-1}
        aria-label="Cerrar modal"
      />

      {/* Modal */}
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card/95 px-6 py-4 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className={categoryColor}>
              {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
            </Badge>
            {event.isFree ? (
              <Badge variant="outline" className="border-success/30 bg-success/10 text-success">
                Gratis
              </Badge>
            ) : (
              <Badge variant="outline">
                <DollarSign className="mr-1 h-3 w-3" />${event.price}
              </Badge>
            )}
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-accent transition-colors"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {/* Title */}
          <h2 className="mb-2 text-balance text-2xl font-bold text-foreground">
            {event.title}
          </h2>

          {/* Organizer */}
          {event.organizerName && (
            <div className="mb-6 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {event.organizerName.charAt(0)}
              </div>
              <span className="text-sm text-muted-foreground">
                Organizado por{" "}
                <span className="font-medium text-foreground">{event.organizerName}</span>
              </span>
            </div>
          )}

          {/* Info Cards */}
          <div className="mb-6 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary/50 p-4">
              <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground capitalize">{formattedDate}</p>
                <p className="text-xs text-muted-foreground">
                  {formattedTime}
                  {endTime ? ` - ${endTime}` : ""} hrs
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary/50 p-4">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">{event.locationName}</p>
                {event.locationAddress && (
                  <p className="text-xs text-muted-foreground">{event.locationAddress}</p>
                )}
              </div>
            </div>
            {event.capacity && (
              <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary/50 p-4">
                <Users className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">{event.capacity} personas</p>
                  <p className="text-xs text-muted-foreground">Capacidad maxima</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary/50 p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">{event.status === "published" ? "Activo" : event.status}</p>
                <p className="text-xs text-muted-foreground">Estado del evento</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="mb-2 text-sm font-semibold text-foreground">Acerca del evento</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{event.description}</p>
          </div>

          {/* Map */}
          {event.locationLat && event.locationLng && (
            <div className="mb-6">
              <h3 className="mb-2 text-sm font-semibold text-foreground">Ubicacion</h3>
              <GoogleMapEmbed
                lat={event.locationLat}
                lng={event.locationLng}
                locationName={event.locationName}
              />
            </div>
          )}

          {/* Action */}
          <div className="flex gap-3">
            <Button className="flex-1" size="lg">
              <CalendarDays className="mr-2 h-4 w-4" />
              Asistir al Evento
            </Button>
            {event.locationAddress && (
              <Button
                variant="outline"
                size="lg"
                onClick={() =>
                  window.open(
                    `https://www.google.com/maps/search/?api=1&query=${event.locationLat},${event.locationLng}`,
                    "_blank"
                  )
                }
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Ver Mapa
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
