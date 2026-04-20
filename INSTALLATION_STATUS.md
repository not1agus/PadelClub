# ✅ Estado de la Instalación

## Instalaciones Completadas

✅ **Backend Dependencies** - Instalado correctamente
- NestJS
- Prisma
- JWT & Passport
- bcrypt
- class-validator
- Y todas las dependencias necesarias

✅ **Prisma Client** - Generado correctamente
- Cliente de base de datos listo para usar

✅ **Frontend Dependencies** - Instalado correctamente
- Next.js 14
- React 18
- Tailwind CSS
- Axios
- Zustand
- Capacitor
- TypeScript

---

## 🚀 Próximos Pasos

### 1. Configurar PostgreSQL

Primero necesitas tener PostgreSQL corriendo. Si no lo tienes instalado:

**Windows:**
- Descargar desde: https://www.postgresql.org/download/windows/
- O usar Docker: `docker run --name postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres`

**Crear base de datos:**
```sql
CREATE DATABASE padelclub;
```

### 2. Configurar variables de entorno

Ya están creadas las plantillas, solo verifica que los archivos `.env` tengan las credenciales correctas:

**Backend** (`backend/.env`):
```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/padelclub"
# Resto ya está configurado
```

### 3. Ejecutar migraciones de Prisma

```bash
cd backend
npm run prisma:migrate
```

Esto creará todas las tablas en tu base de datos.

### 4. Ejecutar seed (datos iniciales)

```bash
cd backend
npx tsx prisma/seed.ts
```

Esto creará:
- 5 categorías (Principiante, Aficionados, Cuarta, Tercera, Open)
- 4 pistas
- 1 usuario admin (admin@padelclub.com / admin123)
- 3 usuarios de prueba

### 5. Iniciar Backend

```bash
cd backend
npm run start:dev
```

El backend estará en: http://localhost:3001

### 6. Iniciar Frontend (nueva terminal)

```bash
cd frontend
npm run dev
```

El frontend estará en: http://localhost:3000

---

## 🎯 Verificar Instalación

### Backend
```bash
cd backend
npm run start:dev
```

Si ves: `Nest application successfully started` - ✅ Todo bien

### Frontend
```bash
cd frontend
npm run dev
```

Si ves: `ready - started server on 0.0.0.0:3000` - ✅ Todo bien

---

## 📝 Credenciales de Prueba

Después de ejecutar el seed:

**Admin:**
- Email: admin@padelclub.com
- Password: admin123

**Usuarios normales:**
- juan@example.com / password123
- maria@example.com / password123
- carlos@example.com / password123

---

## 🔧 Comandos Útiles

```bash
# Ver base de datos visualmente
cd backend
npm run prisma:studio

# Reiniciar base de datos (CUIDADO: borra todo)
npm run prisma:migrate reset

# Ver logs del backend
npm run start:dev

# Build de producción
npm run build
npm run start:prod
```

---

## ❓ Solución de Problemas

### Error: "Can't reach database server"
- Verificar que PostgreSQL esté corriendo
- Verificar credenciales en `.env`
- Verificar que la base de datos `padelclub` existe

### Error en migraciones
```bash
cd backend
npx prisma migrate reset
npx prisma generate
npm run prisma:migrate
```

### Puerto 3000 o 3001 ocupado
Cambiar el puerto en:
- Backend: `.env` → `PORT=3002`
- Frontend: `npm run dev -- -p 3001`

---

## 🎉 ¡Listo!

Una vez completados estos pasos, podrás:
1. Visitar http://localhost:3000
2. Hacer clic en "Registrarse" o "Iniciar Sesión"
3. Usar las credenciales de prueba
4. Explorar todo el sistema

Para más detalles, consulta:
- `README.md` - Documentación completa
- `QUICK_START.md` - Guía rápida
- `DEPLOYMENT.md` - Deploy a producción
