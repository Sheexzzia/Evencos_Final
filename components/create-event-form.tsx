"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/app-context"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { GoogleMapEmbed } from "@/components/google-map-embed"
import { EVENT_CATEGORIES, type EventCategory } from "@/lib/database-schema"
import { CalendarDays, MapPin, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react"
import Link from "next/link"

interface EventFormData {
  title: string
  description: string
  date: string
  endDate: string
  locationName: string
  locationAddress: string
  locationLat: string
  locationLng: string
  category: EventCategory | ""
  capacity: string
  price: string
  isFree: boolean
}

const initialFormData: EventFormData = {
  title: "",
  description: "",
  date: "",
  endDate: "",
  locationName: "",
  locationAddress: "",
  locationLat: "4.6097",
  locationLng: "-74.0817",
  category: "",
  capacity: "",
  price: "0",
  isFree: true,
}

interface CreateEventFormProps {
  initialData?: Partial<EventFormData> & { id?: string }
  isEditing?: boolean
  onSubmit?: (data: EventFormData) => Promise<void>
}

export function CreateEventForm({ initialData, isEditing, onSubmit }: CreateEventFormProps) {
  const router = useRouter()
  const { auth, addEvent } = useApp()
  const [formData, setFormData] = useState<EventFormData>(() => ({
    ...initialFormData,
    ...initialData,
  }))
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof EventFormData, string>>>({})

  const updateField = (field: keyof EventFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof EventFormData, string>> = {}
    if (!formData.title.trim()) newErrors.title = "El titulo es requerido"
    if (!formData.description.trim()) newErrors.description = "La descripcion es requerida"
    if (!formData.date) newErrors.date = "La fecha es requerida"
    if (!formData.locationName.trim()) newErrors.locationName = "El lugar es requerido"
    if (!formData.category) newErrors.category = "La categoria es requerida"
    if (!formData.isFree && (!formData.price || parseFloat(formData.price) <= 0)) {
      newErrors.price = "Indica un precio valido"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    if (!auth.isAuthenticated) {
      router.push("/login")
      return
    }

    setLoading(true)
    try {
      if (onSubmit) {
        await onSubmit(formData)
      } else {
        await addEvent({
          title: formData.title,
          description: formData.description,
          date: formData.date,
          endDate: formData.endDate || undefined,
          locationName: formData.locationName,
          locationAddress: formData.locationAddress || undefined,
          locationLat: formData.locationLat ? parseFloat(formData.locationLat) : undefined,
          locationLng: formData.locationLng ? parseFloat(formData.locationLng) : undefined,
          category: formData.category as EventCategory,
          capacity: formData.capacity ? parseInt(formData.capacity) : undefined,
          price: formData.isFree ? 0 : parseFloat(formData.price),
          isFree: formData.isFree,
          status: "published",
          organizerId: auth.user!.id,
          organizerName: auth.user!.name,
        })
      }
      setSuccess(true)
      setTimeout(() => {
        router.push(isEditing ? "/mis-eventos" : "/")
      }, 1500)
    } catch {
      // handle error
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 className="h-8 w-8 text-success" />
        </div>
        <h2 className="mb-2 text-2xl font-bold text-foreground">
          {isEditing ? "Evento actualizado" : "Evento creado exitosamente"}
        </h2>
        <p className="text-muted-foreground">Redirigiendo...</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
      {/* Back link */}
      <Link
        href={isEditing ? "/mis-eventos" : "/"}
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {isEditing ? "Volver a mis eventos" : "Volver al inicio"}
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">
          {isEditing ? "Editar Evento" : "Crear Nuevo Evento"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {isEditing
            ? "Modifica los detalles de tu evento."
            : "Completa la informacion para publicar tu evento."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarDays className="h-5 w-5 text-primary" />
              Informacion Basica
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Titulo del Evento *</Label>
              <Input
                id="title"
                placeholder="Ej: Festival de Jazz en el Parque"
                value={formData.title}
                onChange={(e) => updateField("title", e.target.value)}
                className={errors.title ? "border-destructive" : ""}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Descripcion *</Label>
              <Textarea
                id="description"
                placeholder="Describe tu evento, que actividades habra, que pueden esperar los asistentes..."
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                rows={4}
                className={errors.description ? "border-destructive" : ""}
              />
              {errors.description && (
                <p className="text-xs text-destructive">{errors.description}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="category">Categoria *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => updateField("category", value)}
              >
                <SelectTrigger id="category" className={errors.category ? "border-destructive" : ""}>
                  <SelectValue placeholder="Selecciona una categoria" />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-xs text-destructive">{errors.category}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="date">Fecha y Hora de Inicio *</Label>
                <Input
                  id="date"
                  type="datetime-local"
                  value={formData.date}
                  onChange={(e) => updateField("date", e.target.value)}
                  className={errors.date ? "border-destructive" : ""}
                />
                {errors.date && (
                  <p className="text-xs text-destructive">{errors.date}</p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="endDate">Fecha y Hora de Fin</Label>
                <Input
                  id="endDate"
                  type="datetime-local"
                  value={formData.endDate}
                  onChange={(e) => updateField("endDate", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-primary" />
              Ubicacion
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="locationName">Nombre del Lugar *</Label>
                <Input
                  id="locationName"
                  placeholder="Ej: Parque Simon Bolivar"
                  value={formData.locationName}
                  onChange={(e) => updateField("locationName", e.target.value)}
                  className={errors.locationName ? "border-destructive" : ""}
                />
                {errors.locationName && (
                  <p className="text-xs text-destructive">{errors.locationName}</p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="locationAddress">Direccion</Label>
                <Input
                  id="locationAddress"
                  placeholder="Ej: Calle 63 #59-06, Bogota"
                  value={formData.locationAddress}
                  onChange={(e) => updateField("locationAddress", e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="locationLat">Latitud</Label>
                <Input
                  id="locationLat"
                  type="number"
                  step="any"
                  placeholder="4.6097"
                  value={formData.locationLat}
                  onChange={(e) => updateField("locationLat", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="locationLng">Longitud</Label>
                <Input
                  id="locationLng"
                  type="number"
                  step="any"
                  placeholder="-74.0817"
                  value={formData.locationLng}
                  onChange={(e) => updateField("locationLng", e.target.value)}
                />
              </div>
            </div>

            {/* Map Preview */}
            {formData.locationLat && formData.locationLng && (
              <GoogleMapEmbed
                lat={parseFloat(formData.locationLat) || 0}
                lng={parseFloat(formData.locationLng) || 0}
                locationName={formData.locationName || "Ubicacion del evento"}
              />
            )}
          </CardContent>
        </Card>

        {/* Pricing & Capacity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Precio y Capacidad</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/50 p-4">
              <div>
                <Label className="text-sm font-medium">Evento Gratuito</Label>
                <p className="text-xs text-muted-foreground">Activa si el evento no tiene costo</p>
              </div>
              <Switch
                checked={formData.isFree}
                onCheckedChange={(checked) => {
                  updateField("isFree", checked)
                  if (checked) updateField("price", "0")
                }}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {!formData.isFree && (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="price">Precio (USD) *</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="25.00"
                    value={formData.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    className={errors.price ? "border-destructive" : ""}
                  />
                  {errors.price && (
                    <p className="text-xs text-destructive">{errors.price}</p>
                  )}
                </div>
              )}
              <div className="flex flex-col gap-2">
                <Label htmlFor="capacity">Capacidad Maxima</Label>
                <Input
                  id="capacity"
                  type="number"
                  min="1"
                  placeholder="100"
                  value={formData.capacity}
                  onChange={(e) => updateField("capacity", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3">
          <Link href={isEditing ? "/mis-eventos" : "/"}>
            <Button type="button" variant="outline">
              Cancelar
            </Button>
          </Link>
          <Button type="submit" disabled={loading} size="lg">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditing ? "Guardando..." : "Creando..."}
              </>
            ) : isEditing ? (
              "Guardar Cambios"
            ) : (
              "Publicar Evento"
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
