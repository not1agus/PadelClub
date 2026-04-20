# Guía de Deployment

## 🚀 Deployment en Producción

### Backend (Railway / Render / Heroku)

#### 1. Preparar Base de Datos

**Railway:**
```bash
# Crear proyecto y añadir PostgreSQL
railway init
railway add
# Seleccionar PostgreSQL
```

**Render:**
- Crear base de datos PostgreSQL desde el dashboard
- Copiar la `DATABASE_URL`

#### 2. Configurar Variables de Entorno

En el panel de tu proveedor cloud, configurar:

```bash
DATABASE_URL=postgresql://...  # URL de tu BD PostgreSQL
JWT_SECRET=<generar-secreto-seguro>
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=<generar-otro-secreto-seguro>
REFRESH_TOKEN_EXPIRES_IN=7d
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://tu-frontend.vercel.app
RESERVATION_DURATION_MINUTES=90
MIN_CANCEL_HOURS=2
BLOCKED_START_HOUR=1
BLOCKED_END_HOUR=8
```

**Generar secretos seguros:**
```bash
# En Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

#### 3. Deploy del Backend

**Railway:**
```bash
railway up
```

**Render:**
- Conectar repositorio de GitHub
- Build Command: `npm install && npm run build && npx prisma generate && npx prisma migrate deploy`
- Start Command: `npm run start:prod`

**Heroku:**
```bash
heroku create tu-app-backend
heroku addons:create heroku-postgresql:mini
git push heroku main
heroku run npx prisma migrate deploy
```

#### 4. Ejecutar Seed (Una vez)

```bash
# Railway
railway run npx tsx prisma/seed.ts

# Render (desde consola web)
npx tsx prisma/seed.ts

# Heroku
heroku run npx tsx prisma/seed.ts
```

---

### Frontend (Vercel / Netlify)

#### 1. Preparar para Deploy

Asegurarse de que `next.config.js` está configurado:
```javascript
const nextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true
  }
}
```

#### 2. Configurar Variables de Entorno

En Vercel/Netlify dashboard:
```bash
NEXT_PUBLIC_API_URL=https://tu-backend.railway.app/api
```

#### 3. Deploy del Frontend

**Vercel (Recomendado para Next.js):**
```bash
npm install -g vercel
vercel login
vercel
# Seguir instrucciones
```

O conectar repositorio desde dashboard de Vercel.

**Netlify:**
- Build Command: `npm run build`
- Publish Directory: `.next`

---

### Aplicación Móvil (Android/iOS)

#### Android

```bash
cd frontend

# 1. Build de Next.js
npm run build:capacitor

# 2. Añadir plataforma Android (primera vez)
npx cap add android

# 3. Sincronizar código
npm run sync:android

# 4. Abrir en Android Studio
npm run open:android

# 5. En Android Studio:
# - Build > Generate Signed Bundle / APK
# - Seguir wizard para crear keystore
# - Generar APK o AAB para Google Play
```

**Configurar dominio de producción:**

Editar `frontend/capacitor.config.ts`:
```typescript
const config: CapacitorConfig = {
  appId: 'com.padelclub.app',
  appName: 'Padel Club',
  webDir: 'out',
  server: {
    androidScheme: 'https',
    // Para desarrollo local descomentar:
    // url: 'http://192.168.1.X:3000',
    // cleartext: true
  }
};
```

#### iOS

```bash
cd frontend

# 1. Build de Next.js
npm run build:capacitor

# 2. Añadir plataforma iOS (primera vez)
npx cap add ios

# 3. Sincronizar código
npm run sync:ios

# 4. Abrir en Xcode
npm run open:ios

# 5. En Xcode:
# - Configurar equipo de desarrollo
# - Product > Archive
# - Distribuir a App Store
```

---

## 🔒 Checklist de Seguridad Pre-Deploy

- [ ] Cambiar `JWT_SECRET` y `REFRESH_TOKEN_SECRET`
- [ ] Configurar `CORS_ORIGIN` con dominio real
- [ ] Cambiar contraseña del usuario admin
- [ ] Verificar que `.env` está en `.gitignore`
- [ ] Configurar HTTPS (Let's Encrypt)
- [ ] Habilitar rate limiting (opcional, usar `@nestjs/throttler`)
- [ ] Configurar logging (winston/pino)
- [ ] Habilitar backups automáticos de BD
- [ ] Revisar permisos de roles
- [ ] Testear en staging antes de producción

---

## 📊 Monitoreo

### Logs del Backend

**Railway:**
```bash
railway logs
```

**Heroku:**
```bash
heroku logs --tail
```

**Render:**
- Ver logs desde dashboard

### Prisma Studio en Producción (Temporal)

**No recomendado en producción**, pero para debug:
```bash
# Railway
railway run npx prisma studio

# Heroku  
heroku run npx prisma studio
```

---

## 🔄 CI/CD (Opcional)

### GitHub Actions

Crear `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: cd backend && npm ci
      - run: cd backend && npm test

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      # Tu proveedor cloud tiene actions específicas
      # Railway: railway/actions
      # Render: auto-deploy al hacer push

  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
```

---

## 💾 Backups

### Base de Datos

**Railway:**
- Backups automáticos incluidos

**Render:**
- Plan de pago incluye backups

**Heroku:**
```bash
heroku pg:backups:capture
heroku pg:backups:download
```

**Backup manual:**
```bash
pg_dump $DATABASE_URL > backup.sql
```

**Restaurar:**
```bash
psql $DATABASE_URL < backup.sql
```

---

## 🐛 Troubleshooting en Producción

### Error: Prisma Client no generado
```bash
npx prisma generate
```

### Error: Migraciones no aplicadas
```bash
npx prisma migrate deploy
```

### Error de CORS
Verificar `CORS_ORIGIN` en variables de entorno del backend.

### App móvil no conecta al backend
- Verificar que `NEXT_PUBLIC_API_URL` está en producción
- Verificar firewall/CORS
- En desarrollo móvil local, usar IP local (no localhost)

---

## 📈 Escalabilidad

Para escalar la aplicación:

1. **Base de Datos**: 
   - Conexión pooling (PgBouncer)
   - Read replicas para consultas

2. **Backend**:
   - Múltiples instancias
   - Load balancer
   - Cache con Redis

3. **Frontend**:
   - CDN (Vercel incluye)
   - Static asset caching

4. **Optimizaciones**:
   - Índices en BD (ya incluidos en schema)
   - Lazy loading en frontend
   - Pagination en todos los listados

---

## 📝 Post-Deploy

1. Crear primer usuario admin
2. Ejecutar seed para categorías y pistas
3. Testear flujo completo:
   - Registro
   - Login
   - Crear reserva
   - Crear partido
   - Aprobar partido (admin)
4. Monitorear logs primeras 24h
5. Configurar alertas (Sentry, rollbar, etc.)

---

✅ **Tu aplicación está lista para producción!**
