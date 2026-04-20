# Padel Club - Sistema de Gestión Completo

Sistema completo y escalable para la gestión de un club de pádel con reservas, ranking por categorías, roles y panel de administración.

---

## 🚀 Características Principales

### Sistema de Reservas
- ✅ Reservas de **1h 30min fijas**
- ✅ Horario bloqueado entre **01:00 y 08:00**
- ✅ Validación de conflictos con **transacciones de BD**
- ✅ No se puede cancelar con menos de **2 horas de antelación**
- ✅ Pago siempre en efectivo (NO online)

### Sistema de Ranking
- 🏆 Ranking por **5 categorías jerárquicas**
- 🏆 Partidos deben ser **aprobados por Admin/Responsable**
- 🏆 Validación automática: jugadores no pueden jugar **2 niveles por debajo**
- 🏆 Sistema de puntos (+3 victoria, +0 derrota)
- 🏆 Preparado para expansión (temporadas, ligas, torneos)

### Sistema de Roles
- 👤 **USER**: Reservar, ver reservas, participar en ranking
- 👨‍💼 **ADMIN / RESPONSABLE**: Gestionar usuarios, aprobar partidos, bloquear horarios

### Seguridad
- 🔒 JWT Access Token (15 min) + Refresh Token (7 días)
- 🔒 Passwords hasheadas con **bcrypt**
- 🔒 Validaciones siempre en **backend**
- 🔒 Role-based access control (RBAC)

---

## 📁 Estructura del Proyecto

```
PadelClub/
├── backend/              # NestJS Backend
│   ├── src/
│   │   ├── auth/        # Autenticación JWT
│   │   ├── users/       # Gestión de usuarios
│   │   ├── courts/      # Gestión de pistas
│   │   ├── categories/  # Categorías de ranking
│   │   ├── reservations/# Sistema de reservas
│   │   ├── matches/     # Partidos de ranking
│   │   ├── ranking/     # Sistema de ranking
│   │   ├── news/        # Novedades del club
│   │   ├── admin/       # Panel administración
│   │   ├── common/      # Guards, decorators
│   │   └── prisma/      # Prisma service
│   └── prisma/
│       └── schema.prisma
│
└── frontend/            # Next.js Frontend
    ├── src/
    │   ├── app/         # App Router
    │   ├── components/  # Componentes reutilizables
    │   ├── services/    # API clients
    │   ├── store/       # Estado global (Zustand)
    │   └── types/       # TypeScript types
    └── capacitor.config.ts
```

---

## 🛠️ Tecnologías Utilizadas

### Backend
- **Framework**: NestJS
- **Base de Datos**: PostgreSQL
- **ORM**: Prisma
- **Autenticación**: JWT + Refresh Tokens
- **Validación**: class-validator, class-transformer
- **Seguridad**: bcrypt, passport

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Estilos**: Tailwind CSS
- **Estado Global**: Zustand
- **HTTP Client**: Axios
- **Mobile**: Capacitor (iOS/Android)
- **TypeScript**: Full type safety

---

## 📦 Instalación

### Prerrequisitos
- Node.js >= 18
- PostgreSQL >= 14
- npm o yarn

### 1. Clonar y Configurar Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de PostgreSQL

# Generar Prisma Client
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# (Opcional) Abrir Prisma Studio para ver la BD
npm run prisma:studio
```

### 2. Configurar Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Copiar variables de entorno
cp .env.example .env.local
# Editar .env.local si es necesario (por defecto apunta a localhost:3001)
```

---

## 🚀 Ejecución en Desarrollo

### Backend
```bash
cd backend
npm run start:dev
```
El backend estará disponible en: **http://localhost:3001**

API Docs: **http://localhost:3001/api**

### Frontend
```bash
cd frontend
npm run dev
```

El frontend estará disponible en: **http://localhost:3000**

---

## 📊 Base de Datos

### Inicializar Categorías (Datos de Prueba)

Después de ejecutar las migraciones, puedes crear las 5 categorías iniciales:

```sql
INSERT INTO "Category" (id, name, level, description) VALUES
  (gen_random_uuid(), 'Principiante', 1, 'Nivel inicial'),
  (gen_random_uuid(), 'Aficionados', 2, 'Nivel amateur'),
  (gen_random_uuid(), 'Cuarta', 3, 'Nivel intermedio'),
  (gen_random_uuid(), 'Tercera', 4, 'Nivel avanzado'),
  (gen_random_uuid(), 'Open', 5, 'Nivel profesional');
```

### Crear Usuario Admin

Registra un usuario normalmente y luego actualiza su rol a ADMIN en la base de datos:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'tu@email.com';
```

---

## 🎯 Endpoints Principales

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/refresh` - Renovar access token
- `POST /api/auth/logout` - Cerrar sesión

### Usuarios
- `GET /api/users/profile` - Obtener perfil actual
- `PATCH /api/users/profile` - Actualizar perfil
- `GET /api/users` - Listar usuarios (ADMIN)
- `PATCH /api/users/:id/categories` - Asignar categorías (ADMIN)
- `PATCH /api/users/:id/block` - Bloquear usuario (ADMIN)

### Reservas
- `POST /api/reservations` - Crear reserva
- `GET /api/reservations` - Mis reservas
- `GET /api/reservations/all` - Todas las reservas (ADMIN)
- `DELETE /api/reservations/:id` - Cancelar reserva
- `DELETE /api/reservations/:id/admin` - Eliminar reserva (ADMIN)

### Partidos
- `POST /api/matches` - Crear partido de ranking
- `GET /api/matches/pending` - Partidos pendientes (ADMIN)
- `PATCH /api/matches/:id/approve` - Aprobar partido (ADMIN)
- `PATCH /api/matches/:id/reject` - Rechazar partido (ADMIN)
- `PATCH /api/matches/:id/score` - Actualizar resultado

### Ranking
- `GET /api/ranking/category/:categoryId` - Ranking por categoría
- `GET /api/ranking/user/:userId` - Ranking de usuario
- `GET /api/ranking/me` - Mi ranking

### Categorías
- `GET /api/categories` - Listar categorías
- `POST /api/categories` - Crear categoría (ADMIN)

### Pistas
- `GET /api/courts` - Listar pistas
- `GET /api/courts/:id/availability` - Ver disponibilidad
- `POST /api/courts` - Crear pista (ADMIN)

### Administración
- `GET /api/admin/dashboard` - Estadísticas
- `POST /api/admin/block-schedule` - Bloquear horario
- `GET /api/admin/block-schedule` - Horarios bloqueados
- `DELETE /api/admin/block-schedule/:id` - Eliminar bloqueo

### Novedades
- `GET /api/news` - Listar novedades
- `POST /api/news` - Crear novedad (ADMIN)

---

## 📱 Compilar para Móvil (Capacitor)

### Android

```bash
cd frontend

# Build de Next.js
npm run build:capacitor

# Sincronizar con Capacitor
npm run sync:android

# Abrir en Android Studio
npm run open:android
```

### iOS

```bash
cd frontend

# Build de Next.js
npm run build:capacitor

# Sincronizar con Capacitor
npm run sync:ios

# Abrir en Xcode
npm run open:ios
```

---

## 🔐 Variables de Entorno

### Backend (.env)
```bash
DATABASE_URL="postgresql://user:password@localhost:5432/padelclub"
JWT_SECRET="tu-secreto-muy-seguro"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_SECRET="tu-refresh-secret"
REFRESH_TOKEN_EXPIRES_IN="7d"
PORT=3001
CORS_ORIGIN="http://localhost:3000"
RESERVATION_DURATION_MINUTES=90
MIN_CANCEL_HOURS=2
BLOCKED_START_HOUR=1
BLOCKED_END_HOUR=8
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

---

## 🧪 Testing

### Backend
```bash
cd backend

# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

---

## 🔒 Reglas de Negocio Implementadas

1. **Duración de Reservas**: SIEMPRE 1h 30min (90 minutos)
2. **Horario Bloqueado**: 01:00 - 08:00 (configurable)
3. **Cancelación**: Solo si faltan más de 2 horas
4. **Doble Reserva**: Prevenida con transacciones de BD
5. **Usuarios Bloqueados**: No pueden reservar ni participar
6. **Categorías**: Máximo 2 por usuario
7. **Validación de Partidos**: No permitir participar 2 niveles por debajo
8. **Aprobación Manual**: Todos los partidos de ranking requieren aprobación
9. **Sistema de Puntos**: +3 victoria, +0 derrota (preparado para expansión)

---

## 🚀 Deployment (Producción)

### Backend (Railway, Render, etc.)
1. Crear base de datos PostgreSQL
2. Configurar variables de entorno
3. Ejecutar `npm run build`
4. Ejecutar `npm run prisma:generate`
5. Ejecutar `npm run prisma:migrate`
6. Ejecutar `npm run start:prod`

### Frontend (Vercel, Netlify)
1. Conectar repositorio
2. Configurar `NEXT_PUBLIC_API_URL` con URL del backend
3. Build command: `npm run build`
4. Output directory: `.next`

---

## 📝 Licencia

MIT

---

## 👥 Autor

Sistema desarrollado para gestión completa de clubes de pádel.
