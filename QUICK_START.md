# Guía de Inicio Rápido

## 📝 Pasos para empezar

### 1. Instalar dependencias

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Configurar PostgreSQL

Crear base de datos:
```sql
CREATE DATABASE padelclub;
```

### 3. Configurar variables de entorno

**Backend** (`backend/.env`):
```bash
DATABASE_URL="postgresql://usuario:password@localhost:5432/padelclub"
JWT_SECRET="cambiar-en-produccion"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_SECRET="cambiar-refresh-en-produccion"
REFRESH_TOKEN_EXPIRES_IN="7d"
PORT=3001
CORS_ORIGIN="http://localhost:3000"
RESERVATION_DURATION_MINUTES=90
MIN_CANCEL_HOURS=2
BLOCKED_START_HOUR=1
BLOCKED_END_HOUR=8
```

**Frontend** (`frontend/.env.local`):
```bash
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 4. Ejecutar migraciones y seed

```bash
cd backend

# Generar Prisma Client
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# Ejecutar seed (datos iniciales)
npx tsx prisma/seed.ts
```

### 5. Iniciar servidores

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 6. Acceder a la aplicación

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api

### 7. Credenciales de prueba

Después del seed:
- **Admin**: admin@padelclub.com / admin123
- **Usuario 1**: juan@example.com / password123
- **Usuario 2**: maria@example.com / password123
- **Usuario 3**: carlos@example.com / password123

---

## 🔧 Comandos útiles

### Backend
```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod

# Prisma
npm run prisma:studio    # Abrir interfaz visual de BD
npm run prisma:generate  # Generar cliente de Prisma
npm run prisma:migrate   # Ejecutar migraciones
```

### Frontend
```bash
# Desarrollo
npm run dev

# Producción
npm run build
npm run start

# Mobile
npm run build:capacitor
npm run sync:android
npm run open:android
```

---

## 📱 Compilar para móvil

### Android
```bash
cd frontend
npm run build:capacitor
npx cap add android
npm run sync:android
npm run open:android
```

### iOS
```bash
cd frontend
npm run build:capacitor
npx cap add ios
npm run sync:ios
npm run open:ios
```

---

## 🐛 Solución de problemas

### Error de conexión a BD
- Verificar que PostgreSQL esté corriendo
- Verificar credenciales en `.env`
- Verificar que la base de datos existe

### Error de CORS
- Verificar `CORS_ORIGIN` en backend `.env`
- Verificar `NEXT_PUBLIC_API_URL` en frontend `.env.local`

### Prisma Client no encontrado
```bash
cd backend
npm run prisma:generate
```

### No aparecen categorías
```bash
cd backend
npx tsx prisma/seed.ts
```

---

## 📚 Documentación adicional

Ver [README.md](../README.md) para documentación completa.
