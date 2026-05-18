"use client"

import { useState } from "react"
import { useApp } from "@/lib/app-context"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { GoogleMapEmbed } from "@/components/google-map-embed"
import {
  CalendarDays,
  MapPin,
  Edit3,
  Trash2,
  Plus,
  LayoutDashboard,
  Loader2,
  Users,
  DollarSign,
  Clock,
  AlertTriangle,
} from "lucide-react"
import type { EventData, EventCategory } from "@/lib/database-schema"
import { EVENT_CATEGORIES, CATEGORY_COLORS } from "@/lib/database-schema"
import Link from "next/link"
import { useRouter } from "next/navigation"

export function MyEventsDashboard() {
  const { auth, getUserEvents, editEvent, removeEvent, refreshEvents } = useApp()
  const router = useRouter()
  const [editingEvent, setEditingEvent] = useState<EventData | null>(null)
  const [deletingEvent, setDeletingEvent] = useState<EventData | null>(null)
  const [loading, setLoading] = useState(false)

  if (!auth.isAuthenticated) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <LayoutDashboard className="h-8 w-8 text-primary" />
        </div>
        <h2 className="mb-2 text-2xl font-bold text-foreground">
          Inicia sesion para ver tus eventos
        </h2>
        <p className="mb-6 max-w-md text-muted-foreground">
          Necesitas una cuenta para crear y gestionar eventos.
        </p>
        <div className="flex gap-3">
          <Link href="/login">
            <Button variant="outline">Iniciar Sesion</Button>
          </Link>
          <Link href="/registro">
            <Button>Registrarse</Button>
          </Link>
        </div>
      </div>
    )
  }

  const myEvents = getUserEvents()

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Mis Eventos</h1>
          <p className="mt-1 text-muted-foreground">
            Gestiona los eventos que has creado
          </p>
        </div>
        <Link href="/crear">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Crear Evento
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
              <CalendarDays className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{myEvents.length}</p>
              <p className="text-xs text-muted-foreground">Total Eventos</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/10">
              <Users className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {myEvents.filter((e) => e.status === "published").length}
              </p>
              <p className="text-xs text-muted-foreground">Publicados</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-warning/10">
              <DollarSign className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {myEvents.filter((e) => !e.isFree).length}
              </p>
              <p className="text-xs text-muted-foreground">De pago</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Event List */}
      {myEvents.length > 0 ? (
        <div className="flex flex-col gap-4">
          {myEvents.map((event) => (
            <MyEventCard
              key={event.id}
              event={event}
              onEdit={() => setEditingEvent(event)}
              onDelete={() => setDeletingEvent(event)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <CalendarDays className="mb-4 h-12 w-12 text-muted-foreground/40" />
          <h3 className="mb-2 text-lg font-semibold text-foreground">
            Aun no tienes eventos
          </h3>
          <p className="mb-6 max-w-md text-sm text-muted-foreground">
            Crea tu primer evento y compartelo con el mundo.
          </p>
          <Link href="/crear">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Crear mi primer evento
            </Button>
          </Link>
        </div>
      )}

      {/* Edit Modal */}
      {editingEvent && (
        <EditEventDialog
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSave={async (data) => {
            setLoading(true)
            await editEvent(editingEvent.id, data)
            await refreshEvents()
            setEditingEvent(null)
            setLoading(false)
          }}
          loading={loading}
        />
      )}

      {/* Delete Confirmation */}
      {deletingEvent && (
        <Dialog open onOpenChange={() => setDeletingEvent(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Eliminar Evento
              </DialogTitle>
              <DialogDescription>
                {"Estas seguro de que quieres eliminar "}
                <span className="font-semibold">{deletingEvent.title}</span>
                {"? Esta accion no se puede deshacer."}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeletingEvent(null)}>
                Cancelar
              </Button>
              <Button
                variant="destructive"
                disabled={loading}
                onClick={async () => {
                  setLoading(true)
                  await removeEvent(deletingEvent.id)
                  await refreshEvents()
                  setDeletingEvent(null)
                  setLoading(false)
                }}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Eliminando...
                  </>
                ) : (
                  "Eliminar"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

// ------- Sub-components --------

function MyEventCard({
  event,
  onEdit,
  onDelete,
}: {
  event: EventData
  onEdit: () => void
  onDelete: () => void
}) {
  const formattedDate = format(new Date(event.date), "d MMM yyyy", { locale: es })
  const formattedTime = format(new Date(event.date), "HH:mm", { locale: es })
  const categoryColor = CATEGORY_COLORS[event.category] || "bg-secondary text-secondary-foreground"

  return (
    <Card className="overflow-hidden transition-all hover:shadow-md">
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-start gap-4">
          {/* Color indicator */}
          <div className="hidden h-full w-1 shrink-0 rounded-full bg-primary sm:block" />

          <div className="flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className={categoryColor}>
                {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
              </Badge>
              <Badge
                variant="outline"
                className={
                  event.status === "published"
                    ? "border-success/30 bg-success/10 text-success"
                    : "border-warning/30 bg-warning/10 text-warning"
                }
              >
                {event.status === "published" ? "Publicado" : event.status}
              </Badge>
              {event.isFree ? (
                <Badge variant="outline" className="text-xs">Gratis</Badge>
              ) : (
                <Badge variant="outline" className="text-xs">${event.price}</Badge>
              )}
            </div>

            <h3 className="mb-1 text-lg font-bold text-foreground">{event.title}</h3>
            <p className="mb-2 line-clamp-1 text-sm text-muted-foreground">
              {event.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-primary/70" />
                {formattedDate}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary/70" />
                {formattedTime}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary/70" />
                {event.locationName}
              </span>
              {event.capacity && (
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-primary/70" />
                  {event.capacity} personas
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Edit3 className="mr-1.5 h-3.5 w-3.5" />
            Editar
          </Button>
          <Button variant="outline" size="sm" onClick={onDelete} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Eliminar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function EditEventDialog({
  event,
  onClose,
  onSave,
  loading,
}: {
  event: EventData
  onClose: () => void
  onSave: (data: Partial<EventData>) => Promise<void>
  loading: boolean
}) {
  const [title, setTitle] = useState(event.title)
  const [description, setDescription] = useState(event.description)
  const [date, setDate] = useState(event.date.slice(0, 16))
  const [endDate, setEndDate] = useState(event.endDate?.slice(0, 16) || "")
  const [locationName, setLocationName] = useState(event.locationName)
  const [locationAddress, setLocationAddress] = useState(event.locationAddress || "")
  const [locationLat, setLocationLat] = useState(String(event.locationLat || ""))
  const [locationLng, setLocationLng] = useState(String(event.locationLng || ""))
  const [category, setCategory] = useState(event.category)
  const [capacity, setCapacity] = useState(String(event.capacity || ""))
  const [price, setPrice] = useState(String(event.price))
  const [isFree, setIsFree] = useState(event.isFree)

  const handleSave = () => {
    onSave({
      title,
      description,
      date,
      endDate: endDate || undefined,
      locationName,
      locationAddress: locationAddress || undefined,
      locationLat: locationLat ? parseFloat(locationLat) : undefined,
      locationLng: locationLng ? parseFloat(locationLng) : undefined,
      category,
      capacity: capacity ? parseInt(capacity) : undefined,
      price: isFree ? 0 : parseFloat(price),
      isFree,
    })
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit3 className="h-5 w-5 text-primary" />
            Editar Evento
          </DialogTitle>
          <DialogDescription>
            Modifica los detalles de tu evento
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 py-4">
          {/* Basic */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-title">Titulo</Label>
            <Input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-desc">Descripcion</Label>
            <Textarea
              id="edit-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-category">Categoria</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as EventCategory)}>
              <SelectTrigger id="edit-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EVENT_CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Dates */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-date">Fecha Inicio</Label>
              <Input
                id="edit-date"
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-enddate">Fecha Fin</Label>
              <Input
                id="edit-enddate"
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* Location */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-locname">Lugar</Label>
              <Input
                id="edit-locname"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-locaddr">Direccion</Label>
              <Input
                id="edit-locaddr"
                value={locationAddress}
                onChange={(e) => setLocationAddress(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-lat">Latitud</Label>
              <Input
                id="edit-lat"
                type="number"
                step="any"
                value={locationLat}
                onChange={(e) => setLocationLat(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-lng">Longitud</Label>
              <Input
                id="edit-lng"
                type="number"
                step="any"
                value={locationLng}
                onChange={(e) => setLocationLng(e.target.value)}
              />
            </div>
          </div>

          {/* Map Preview */}
          {locationLat && locationLng && (
            <GoogleMapEmbed
              lat={parseFloat(locationLat) || 0}
              lng={parseFloat(locationLng) || 0}
              locationName={locationName || "Ubicacion"}
            />
          )}

          {/* Pricing */}
          <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/50 p-4">
            <div>
              <Label className="text-sm font-medium">Evento Gratuito</Label>
              <p className="text-xs text-muted-foreground">Sin costo para asistentes</p>
            </div>
            <Switch
              checked={isFree}
              onCheckedChange={(checked) => {
                setIsFree(checked)
                if (checked) setPrice("0")
              }}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {!isFree && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-price">Precio (USD)</Label>
                <Input
                  id="edit-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-capacity">Capacidad</Label>
              <Input
                id="edit-capacity"
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              "Guardar Cambios"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
