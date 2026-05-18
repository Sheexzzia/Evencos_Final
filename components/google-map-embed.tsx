"use client"

/**
 * Google Maps Embed Component
 * 
 * Uses the Google Maps Embed API for displaying location.
 * For future enhancements, integrate the Google Maps JavaScript API
 * with an API key for full interactivity (markers, directions, etc.)
 * 
 * Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in your environment variables
 * for the embed to work. Without it, a placeholder is shown.
 */

interface GoogleMapEmbedProps {
  lat: number
  lng: number
  locationName: string
  className?: string
}

export function GoogleMapEmbed({ lat, lng, locationName, className }: GoogleMapEmbedProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (!apiKey) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/50 p-8 text-center ${className || ""}`}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <p className="mb-1 text-sm font-medium text-foreground">{locationName}</p>
        <p className="mb-3 text-xs text-muted-foreground">
          Lat: {lat.toFixed(4)}, Lng: {lng.toFixed(4)}
        </p>
        <p className="text-xs text-muted-foreground">
          Configura <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> para ver el mapa interactivo
        </p>
      </div>
    )
  }

  const src = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${lat},${lng}&zoom=15`

  return (
    <div className={`overflow-hidden rounded-xl border border-border ${className || ""}`}>
      <iframe
        title={`Mapa de ${locationName}`}
        src={src}
        width="100%"
        height="250"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  )
}
