# Evencos 🎉

Plataforma para crear y descubrir eventos en Colombia.

## Stack

- **Next.js 15** (App Router)
- **React 19**
- **Tailwind CSS v4**
- **Neon PostgreSQL** (base de datos serverless)
- **Vercel** (despliegue)

---

## 🖥️ Correr localmente

### 1. Instalar dependencias

```bash
npm install
# o
pnpm install
```

### 2. Configurar base de datos (Neon)

1. Crea una cuenta gratuita en [neon.tech](https://neon.tech)
2. Crea un nuevo proyecto
3. Copia la **Connection String** (empieza con `postgresql://...`)
4. Crea el archivo `.env.local` en la raíz del proyecto:

```bash
DATABASE_URL=postgresql://tu_usuario:tu_password@ep-xxxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### 3. Crear las tablas

```bash
node scripts/migrate.mjs
```

Esto crea las tablas y agrega eventos de ejemplo.  
Usuarios demo: `carlos@demo.com` / `password` y `ana@demo.com` / `password`

### 4. Iniciar el servidor

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

---

## 🚀 Desplegar en Vercel

### 1. Sube el código a GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/tu-usuario/evencos.git
git push -u origin main
```

### 2. Conectar con Vercel

1. Ve a [vercel.com](https://vercel.com) e inicia sesión
2. Click en **Add New Project**
3. Importa tu repositorio de GitHub
4. En **Environment Variables**, agrega:
   - `DATABASE_URL` = tu connection string de Neon

### 3. Deploy

Click en **Deploy**. Vercel construirá y desplegará automáticamente.

### 4. Ejecutar migración en producción

Una vez desplegado, ejecuta la migración desde tu máquina local apuntando a la DB de producción:

```bash
DATABASE_URL="tu_database_url_de_neon" node scripts/migrate.mjs
```

---

## 📁 Estructura del proyecto

```
evencos/
├── app/
│   ├── api/
│   │   ├── auth/login/     → POST /api/auth/login
│   │   ├── auth/register/  → POST /api/auth/register
│   │   └── events/         → GET/POST /api/events, GET/PATCH/DELETE /api/events/[id]
│   ├── crear/              → Página crear evento
│   ├── login/              → Página login
│   ├── mis-eventos/        → Dashboard del organizador
│   └── registro/           → Página registro
├── components/             → Componentes React
├── lib/
│   ├── db.ts               → Conexión a Neon
│   ├── store.ts            → Operaciones de base de datos
│   ├── app-context.tsx     → Estado global (React Context)
│   └── database-schema.ts  → Tipos TypeScript
└── scripts/
    └── migrate.mjs         → Script de migración SQL
```

## 🔧 Cambios realizados respecto al original

| Problema | Solución |
|----------|----------|
| `next: "16.2.6"` no existe | Cambiado a `^15.2.0` |
| `uuid: "^14.0.0"` no existe | Cambiado a `^9.0.0` |
| Store en memoria (datos se pierden) | Reemplazado con Neon PostgreSQL |
| Contraseñas en texto plano | Hashing con `bcryptjs` |
| Funciones sync en rutas async | Todas las funciones del store son async/await |
