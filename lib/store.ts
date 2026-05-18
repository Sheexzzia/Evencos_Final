import { sql } from "./db"
import { v4 as uuidv4 } from "uuid"
import bcrypt from "bcryptjs"
import type { User, EventData, EventCategory } from "./database-schema"

// ============================================================
// Helpers: convertir snake_case de SQL a camelCase de TS
// ============================================================

function rowToEvent(row: Record<string, unknown>): EventData {
  return {
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    date: row.date as string,
    endDate: row.end_date as string | undefined,
    locationName: row.location_name as string,
    locationAddress: row.location_address as string | undefined,
    locationLat: row.location_lat as number | undefined,
    locationLng: row.location_lng as number | undefined,
    category: row.category as EventCategory,
    imageUrl: row.image_url as string | undefined,
    capacity: row.capacity as number | undefined,
    price: parseFloat(row.price as string) || 0,
    isFree: row.is_free as boolean,
    status: row.status as EventData["status"],
    organizerId: row.organizer_id as string,
    organizerName: row.organizer_name as string | undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }
}

function rowToUser(row: Record<string, unknown>): User {
  return {
    id: row.id as string,
    name: row.name as string,
    email: row.email as string,
    password: row.password_hash as string,
    avatarUrl: row.avatar_url as string | undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }
}

// ============================================================
// Event Operations
// ============================================================

export async function getAllEvents(): Promise<EventData[]> {
  const rows = await sql`
    SELECT e.*, u.name as organizer_name
    FROM events e
    LEFT JOIN users u ON e.organizer_id = u.id
    WHERE e.status = 'published'
    ORDER BY e.date ASC
  `
  return rows.map(rowToEvent)
}

export async function getEventById(id: string): Promise<EventData | undefined> {
  const rows = await sql`
    SELECT e.*, u.name as organizer_name
    FROM events e
    LEFT JOIN users u ON e.organizer_id = u.id
    WHERE e.id = ${id}
  `
  return rows[0] ? rowToEvent(rows[0]) : undefined
}

export async function getEventsByOrganizer(organizerId: string): Promise<EventData[]> {
  const rows = await sql`
    SELECT e.*, u.name as organizer_name
    FROM events e
    LEFT JOIN users u ON e.organizer_id = u.id
    WHERE e.organizer_id = ${organizerId}
    ORDER BY e.created_at DESC
  `
  return rows.map(rowToEvent)
}

export async function getEventsByCategory(category: EventCategory): Promise<EventData[]> {
  const rows = await sql`
    SELECT e.*, u.name as organizer_name
    FROM events e
    LEFT JOIN users u ON e.organizer_id = u.id
    WHERE e.category = ${category} AND e.status = 'published'
    ORDER BY e.date ASC
  `
  return rows.map(rowToEvent)
}

export async function createEvent(
  data: Omit<EventData, "id" | "createdAt" | "updatedAt">
): Promise<EventData> {
  const id = uuidv4()
  const now = new Date().toISOString()
  const rows = await sql`
    INSERT INTO events (
      id, title, description, date, end_date,
      location_name, location_address, location_lat, location_lng,
      category, image_url, capacity, price, is_free, status,
      organizer_id, created_at, updated_at
    ) VALUES (
      ${id}, ${data.title}, ${data.description}, ${data.date}, ${data.endDate ?? null},
      ${data.locationName}, ${data.locationAddress ?? null}, ${data.locationLat ?? null}, ${data.locationLng ?? null},
      ${data.category}, ${data.imageUrl ?? null}, ${data.capacity ?? null}, ${data.price}, ${data.isFree}, ${data.status},
      ${data.organizerId}, ${now}, ${now}
    )
    RETURNING *
  `
  return rowToEvent(rows[0])
}

export async function updateEvent(
  id: string,
  data: Partial<EventData>
): Promise<EventData | undefined> {
  const now = new Date().toISOString()
  const rows = await sql`
    UPDATE events SET
      title = COALESCE(${data.title ?? null}, title),
      description = COALESCE(${data.description ?? null}, description),
      date = COALESCE(${data.date ?? null}, date),
      end_date = COALESCE(${data.endDate ?? null}, end_date),
      location_name = COALESCE(${data.locationName ?? null}, location_name),
      location_address = COALESCE(${data.locationAddress ?? null}, location_address),
      location_lat = COALESCE(${data.locationLat ?? null}, location_lat),
      location_lng = COALESCE(${data.locationLng ?? null}, location_lng),
      category = COALESCE(${data.category ?? null}, category),
      image_url = COALESCE(${data.imageUrl ?? null}, image_url),
      capacity = COALESCE(${data.capacity ?? null}, capacity),
      price = COALESCE(${data.price ?? null}, price),
      is_free = COALESCE(${data.isFree ?? null}, is_free),
      status = COALESCE(${data.status ?? null}, status),
      updated_at = ${now}
    WHERE id = ${id}
    RETURNING *
  `
  return rows[0] ? rowToEvent(rows[0]) : undefined
}

export async function deleteEvent(id: string): Promise<boolean> {
  const rows = await sql`DELETE FROM events WHERE id = ${id} RETURNING id`
  return rows.length > 0
}

// ============================================================
// User Operations
// ============================================================

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const rows = await sql`SELECT * FROM users WHERE email = ${email}`
  return rows[0] ? rowToUser(rows[0]) : undefined
}

export async function getUserById(id: string): Promise<User | undefined> {
  const rows = await sql`SELECT * FROM users WHERE id = ${id}`
  return rows[0] ? rowToUser(rows[0]) : undefined
}

export async function createUser(
  data: Omit<User, "id" | "createdAt" | "updatedAt">
): Promise<User> {
  const id = uuidv4()
  const now = new Date().toISOString()
  const passwordHash = await bcrypt.hash(data.password, 10)
  const rows = await sql`
    INSERT INTO users (id, name, email, password_hash, created_at, updated_at)
    VALUES (${id}, ${data.name}, ${data.email}, ${passwordHash}, ${now}, ${now})
    RETURNING *
  `
  return rowToUser(rows[0])
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<User | null> {
  const rows = await sql`SELECT * FROM users WHERE email = ${email}`
  if (!rows[0]) return null
  const valid = await bcrypt.compare(password, rows[0].password_hash as string)
  return valid ? rowToUser(rows[0]) : null
}
