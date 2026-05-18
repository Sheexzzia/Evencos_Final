// Script para crear las tablas en Supabase PostgreSQL
// Ejecutar con: node scripts/migrate.mjs

import pg from "pg"
const { Client } = pg

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
})

async function migrate() {
  await client.connect()
  console.log("🚀 Ejecutando migraciones...")

  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      avatar_url TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )
  `)
  console.log("✅ Tabla users creada")

  await client.query(`
    CREATE TABLE IF NOT EXISTS events (
      id UUID PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      date TIMESTAMP WITH TIME ZONE NOT NULL,
      end_date TIMESTAMP WITH TIME ZONE,
      location_name VARCHAR(255) NOT NULL,
      location_address TEXT,
      location_lat DECIMAL(10, 8),
      location_lng DECIMAL(11, 8),
      category VARCHAR(100) NOT NULL,
      image_url TEXT,
      capacity INTEGER,
      price DECIMAL(10, 2) DEFAULT 0.00,
      is_free BOOLEAN DEFAULT TRUE,
      status VARCHAR(50) DEFAULT 'published',
      organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )
  `)
  console.log("✅ Tabla events creada")

  await client.query(`CREATE INDEX IF NOT EXISTS idx_events_organizer ON events(organizer_id)`)
  await client.query(`CREATE INDEX IF NOT EXISTS idx_events_date ON events(date)`)
  await client.query(`CREATE INDEX IF NOT EXISTS idx_events_category ON events(category)`)
  await client.query(`CREATE INDEX IF NOT EXISTS idx_events_status ON events(status)`)
  console.log("✅ Índices creados")

  const existing = await client.query(`SELECT id FROM users LIMIT 1`)
  if (existing.rows.length === 0) {
    console.log("📦 Insertando datos de ejemplo...")
    await client.query(`
      INSERT INTO users (id, name, email, password_hash, created_at, updated_at)
      VALUES 
        ('a0000001-0000-0000-0000-000000000001', 'Carlos Martinez', 'carlos@demo.com',
         '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW(), NOW()),
        ('a0000002-0000-0000-0000-000000000002', 'Ana Lopez', 'ana@demo.com',
         '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW(), NOW())
      ON CONFLICT (email) DO NOTHING
    `)
    await client.query(`
      INSERT INTO events (
        id, title, description, date, end_date,
        location_name, location_address, location_lat, location_lng,
        category, capacity, price, is_free, status, organizer_id, created_at, updated_at
      ) VALUES 
        (gen_random_uuid(), 'Festival de Jazz en el Parque Simon Bolivar',
         'Disfruta de una noche increible con los mejores artistas de jazz de Bogota.',
         '2026-06-15T19:00:00Z', '2026-06-15T23:00:00Z',
         'Parque Simon Bolivar', 'Calle 63 #59-06, Bogota', 4.6584, -74.0937,
         'musica', 500, 0, true, 'published', 'a0000001-0000-0000-0000-000000000001', NOW(), NOW()),
        (gen_random_uuid(), 'Hackathon IA 2026',
         '48 horas de desarrollo intenso con inteligencia artificial.',
         '2026-07-20T08:00:00Z', '2026-07-22T20:00:00Z',
         'Centro de Convenciones Agora Bogota', 'Carrera 37 #24-67, Bogota', 4.6297, -74.0925,
         'tecnologia', 200, 25, false, 'published', 'a0000002-0000-0000-0000-000000000002', NOW(), NOW()),
        (gen_random_uuid(), 'Maraton Bogota 10K',
         'Corre los 10 kilometros mas emocionantes de la capital.',
         '2026-08-10T06:00:00Z', '2026-08-10T12:00:00Z',
         'Plaza de Bolivar', 'Carrera 7 #10-68, La Candelaria, Bogota', 4.5981, -74.0758,
         'deportes', 1000, 15, false, 'published', 'a0000001-0000-0000-0000-000000000001', NOW(), NOW())
    `)
    console.log("✅ Datos de ejemplo insertados")
    console.log("   📧 Demo: carlos@demo.com / password")
    console.log("   📧 Demo: ana@demo.com / password")
  }

  await client.end()
  console.log("🎉 Migración completada exitosamente")
}

migrate().catch((err) => {
  console.error("❌ Error en migración. Verifica que DATABASE_URL esté bien configurada en .env.local")
  process.exit(1)
})
