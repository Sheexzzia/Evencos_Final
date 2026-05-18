/**
 * ============================================================
 * DATABASE SCHEMA - Event Management Platform
 * ============================================================
 * 
 * Este archivo define la estructura de la base de datos para
 * la plataforma de gestion de eventos. Actualmente se usa
 * almacenamiento en memoria (mock), pero esta preparado para
 * migrarse a una base de datos real (Supabase, Neon, etc.)
 * 
 * ============================================================
 * SQL Schema (para migracion futura):
 * ============================================================
 * 
 * CREATE TABLE users (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   name VARCHAR(255) NOT NULL,
 *   email VARCHAR(255) UNIQUE NOT NULL,
 *   password_hash VARCHAR(255) NOT NULL,
 *   avatar_url TEXT,
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
 *   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
 * );
 * 
 * CREATE TABLE events (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   title VARCHAR(255) NOT NULL,
 *   description TEXT NOT NULL,
 *   date TIMESTAMP WITH TIME ZONE NOT NULL,
 *   end_date TIMESTAMP WITH TIME ZONE,
 *   location_name VARCHAR(255) NOT NULL,
 *   location_address TEXT,
 *   location_lat DECIMAL(10, 8),
 *   location_lng DECIMAL(11, 8),
 *   category VARCHAR(100) NOT NULL,
 *   image_url TEXT,
 *   capacity INTEGER,
 *   price DECIMAL(10, 2) DEFAULT 0.00,
 *   is_free BOOLEAN DEFAULT TRUE,
 *   status VARCHAR(50) DEFAULT 'published',
 *   organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
 *   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
 * );
 * 
 * CREATE TABLE event_attendees (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
 *   user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 *   status VARCHAR(50) DEFAULT 'confirmed',
 *   registered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
 *   UNIQUE(event_id, user_id)
 * );
 * 
 * CREATE INDEX idx_events_organizer ON events(organizer_id);
 * CREATE INDEX idx_events_date ON events(date);
 * CREATE INDEX idx_events_category ON events(category);
 * CREATE INDEX idx_events_status ON events(status);
 * CREATE INDEX idx_attendees_event ON event_attendees(event_id);
 * CREATE INDEX idx_attendees_user ON event_attendees(user_id);
 * 
 * ============================================================
 */

// TypeScript Interfaces
export interface User {
  id: string
  name: string
  email: string
  password: string // In production: password_hash with bcrypt
  avatarUrl?: string
  createdAt: string
  updatedAt: string
}

export interface EventData {
  id: string
  title: string
  description: string
  date: string
  endDate?: string
  locationName: string
  locationAddress?: string
  locationLat?: number
  locationLng?: number
  category: EventCategory
  imageUrl?: string
  capacity?: number
  price: number
  isFree: boolean
  status: EventStatus
  organizerId: string
  organizerName?: string
  createdAt: string
  updatedAt: string
}

export interface EventAttendee {
  id: string
  eventId: string
  userId: string
  status: "confirmed" | "pending" | "cancelled"
  registeredAt: string
}

export type EventCategory =
  | "musica"
  | "tecnologia"
  | "deportes"
  | "arte"
  | "gastronomia"
  | "negocios"
  | "educacion"
  | "social"

export type EventStatus = "draft" | "published" | "cancelled" | "completed"

export const EVENT_CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: "musica", label: "Musica" },
  { value: "tecnologia", label: "Tecnologia" },
  { value: "deportes", label: "Deportes" },
  { value: "arte", label: "Arte y Cultura" },
  { value: "gastronomia", label: "Gastronomia" },
  { value: "negocios", label: "Negocios" },
  { value: "educacion", label: "Educacion" },
  { value: "social", label: "Social" },
]

export const CATEGORY_COLORS: Record<EventCategory, string> = {
  musica: "bg-rose-100 text-rose-700",
  tecnologia: "bg-sky-100 text-sky-700",
  deportes: "bg-emerald-100 text-emerald-700",
  arte: "bg-amber-100 text-amber-700",
  gastronomia: "bg-orange-100 text-orange-700",
  negocios: "bg-slate-100 text-slate-700",
  educacion: "bg-indigo-100 text-indigo-700",
  social: "bg-pink-100 text-pink-700",
}
