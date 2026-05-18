"use client"

import { format } from "date-fns"
import { es } from "date-fns/locale"
import { CalendarDays, MapPin, Users, Clock, DollarSign } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { EventData } from "@/lib/database-schema"
import { CATEGORY_COLORS } from "@/lib/database-schema"

interface EventCardProps {
  event: EventData
  onClick?: () => void
}

export function EventCard({ event, onClick }: EventCardProps) {
  const formattedDate = format(new Date(event.date), "d 'de' MMMM, yyyy", { locale: es })
  const formattedTime = format(new Date(event.date), "HH:mm", { locale: es })
  const categoryColor = CATEGORY_COLORS[event.category] || "bg-secondary text-secondary-foreground"

  return (
    <Card
      className="group cursor-pointer overflow-hidden border border-border bg-card transition-all hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1"
      onClick={onClick}
    >
      {/* Color bar */}
      <div className="h-1.5 w-full bg-primary" />

      <CardContent className="p-5">
        {/* Category Badge */}
        <div className="mb-3 flex items-center justify-between">
          <Badge variant="secondary" className={categoryColor}>
            {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
          </Badge>
          {event.isFree ? (
            <Badge variant="outline" className="border-success/30 bg-success/10 text-success">
              Gratis
            </Badge>
          ) : (
            <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
              <DollarSign className="h-3.5 w-3.5" />
              {event.price}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="mb-2 text-balance text-lg font-bold leading-tight text-foreground group-hover:text-primary transition-colors">
          {event.title}
        </h3>

        {/* Description */}
        <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {event.description}
        </p>

        {/* Meta Info */}
        <div className="flex flex-col gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-primary/70" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-primary/70" />
            <span>{formattedTime} hrs</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/70" />
            <span className="truncate">{event.locationName}</span>
          </div>
          {event.capacity && (
            <div className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5 shrink-0 text-primary/70" />
              <span>{event.capacity} personas max.</span>
            </div>
          )}
        </div>

        {/* Organizer */}
        {event.organizerName && (
          <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
              {event.organizerName.charAt(0)}
            </div>
            <span className="text-xs text-muted-foreground">
              por <span className="font-medium text-foreground">{event.organizerName}</span>
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
