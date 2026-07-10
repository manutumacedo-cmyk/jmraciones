# Fase 4: Autenticación Supabase + Opciones de Pago

## ✅ Implementado

### 1. **Auth System**
- `lib/auth-client.ts` — Cliente Supabase con persistencia de sesión
- `lib/auth-utils.ts` — Validaciones Zod y helpers
- `context/AuthContext.tsx` — Contexto global de autenticación
- `hooks/useAuth.ts` — Hook para acceder a la sesión

### 2. **Middleware**
- `middleware.ts` — Protección de rutas (`/checkout`, `/profile`, `/orders`)
  - Redirige a login si no está autenticado
  - Previene acceso a auth routes si ya está autenticado

### 3. **Auth Pages**
- `/app/(auth)/login/page.tsx` — Login con email/password + Google OAuth
- `/app/(auth)/signup/page.tsx` — Registro con validaciones
- `/app/(auth)/callback/page.tsx` — Manejo de OAuth callback
- `/app/(auth)/check-email/page.tsx` — Confirmación de email

### 4. **Components**
- `components/AuthForm.tsx` — Formulario reutilizable con validaciones Zod
- `components/GoogleButton.tsx` — Botón de Google OAuth
- `components/UserMenu.tsx` — Avatar dropdown con opciones de usuario

### 5. **Protected Pages**
- `/app/(protected)/profile/page.tsx` — Perfil del usuario + direcciones
- `/app/(protected)/orders/page.tsx` — Historial de órdenes
- `/app/(protected)/settings/page.tsx` — Cambiar contraseña + logout

### 6. **Checkout**
- `/app/checkout/page.tsx` — Flujo de pago híbrido
  - Seleccionar dirección de envío
  - Elegir método de pago (WhatsApp o Transferencia)
  - Resumen de orden

### 7. **API Routes**
- `POST /api/auth/profile` — Actualizar perfil del usuario
- `GET /api/user/addresses` — Listar direcciones
- `POST /api/user/addresses` — Crear dirección
- `GET /api/user/orders` — Listar órdenes del usuario
- `POST /api/orders/whatsapp` — Crear orden con pago WhatsApp
- `POST /api/orders/transfer` — Crear orden con pago por transferencia

### 8. **Schema Updates**
- Archivo: `migrations_phase4_auth.sql`
- Tabla nueva: `user_addresses` con RLS policies
- Campos agregados a `users`: phone, ci, banco, numero_cuenta

---

## 🔧 Setup Local

### 1. **Habilitar Auth en Supabase**

Ve a [Supabase Dashboard](https://app.supabase.com):

1. **Settings → Authentication → Providers**
2. Habilitar:
   - Email/Password ✓
   - Google OAuth (ver abajo)
3. **Settings → Auth → User Registration**
   - Habilitar email confirmations si es necesario
   - Desactivar "Confirm email" para desarrollo

### 2. **Configurar Google OAuth**

1. Ve a [Google Cloud Console](https://console.cloud.google.com)
2. Crear proyecto: "JMRaciones"
3. Ir a **APIs & Services → Credentials**
4. **Create OAuth 2.0 Client ID**:
   - Authorized redirect URIs:
     - `http://localhost:3002/auth/callback`
     - `https://jmraciones.vercel.app/auth/callback`
     - `https://ennlzwjpyvgzodnkzmay.supabase.co/auth/v1/callback`
5. Copiar `Client ID` y `Client Secret`
6. En Supabase:
   - **Settings → Authentication → Providers → Google**
   - Pegar Client ID y Secret
   - Habilitar

### 3. **Variables de Entorno**

Actualizar `.env.local`:

```bash
# Ya está configurado:
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Agregar Google OAuth:
NEXT_PUBLIC_GOOGLE_CLIENT_ID=tu_client_id_aqui
GOOGLE_CLIENT_SECRET=tu_client_secret_aqui

# Admin WhatsApp:
NEXT_PUBLIC_ADMIN_WHATSAPP=5989123456
```

### 4. **Ejecutar SQL Migration**

En Supabase SQL Editor:

1. **Project → SQL Editor**
2. Ejecutar el contenido de `migrations_phase4_auth.sql`

O vía CLI local:

```bash
supabase db push
```

### 5. **Instalar Dependencias (si falta)**

```bash
npm install @supabase/ssr
```

---

## 🧪 Probar Localmente

### 1. **Levantar dev server**

```bash
npm run dev
```

Abre `http://localhost:3002`

### 2. **Flujo de Signup**

1. Click en Header: UserMenu (no aparece porque no hay sesión)
2. Ir a `/auth/signup`
3. Llenar formulario:
   - Nombre: "Juan Pérez"
   - Email: "juan@example.com"
   - Password: "Password123"
   - Aceptar términos
4. Click "Registrarse"
5. Debería ir a `/auth/check-email`

### 3. **Flujo de Login**

1. Ir a `/auth/login`
2. Email: "juan@example.com"
3. Password: "Password123"
4. Click "Iniciar Sesión"
5. Debería redirigir a `/catalog`
6. En Header debería aparecer avatar con email

### 4. **Agregar Dirección**

1. Click en avatar → "Mi Perfil"
2. Sección "Mis Direcciones" → "+ Agregar"
3. Llenar formulario y guardar
4. Debería aparecer en la lista

### 5. **Flujo de Checkout**

1. Agregar productos al carrito
2. Click "Carrito" → "Continuar a Checkout"
3. Debería estar autenticado (si no, redirigir a login)
4. Seleccionar dirección
5. Elegir método de pago
6. Click "Confirmar Orden"

---

## 📋 Próximos Pasos (Fase 5+)

- [ ] Email confirmations al registrarse
- [ ] Email de confirmación de orden
- [ ] Admin panel para gestionar órdenes
- [ ] Webhook de n8n para enviar WhatsApp a admin
- [ ] Integración con MercadoPago (bonus)
- [ ] Sistema de descuentos automáticos

---

## 🐛 Troubleshooting

### "Unauthorized" al hacer POST

- Verificar que `@supabase/ssr` está instalado
- Verificar que el user está autenticado vía `useAuth()`
- Verificar que la tabla tiene RLS enabled

### Google OAuth no funciona

- Verificar redirect URIs en Google Cloud Console
- Verificar que Supabase tiene credentials configurados
- Verificar ambiente (localhost vs prod)

### Direcciones no guardan

- Verificar que tabla `user_addresses` existe
- Verificar RLS policies
- Verificar que user_id se envía correctamente

---

## 📁 Estructura de Archivos

```
app/
├── (auth)/
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   ├── callback/page.tsx
│   └── check-email/page.tsx
├── (protected)/
│   ├── profile/page.tsx
│   ├── orders/page.tsx
│   └── settings/page.tsx
├── checkout/page.tsx
└── api/
    ├── auth/profile/route.ts
    ├── user/
    │   ├── addresses/route.ts
    │   └── orders/route.ts
    └── orders/
        ├── whatsapp/route.ts
        └── transfer/route.ts

components/
├── AuthForm.tsx
├── GoogleButton.tsx
└── UserMenu.tsx

context/
└── AuthContext.tsx

hooks/
└── useAuth.ts

lib/
├── auth-client.ts
└── auth-utils.ts

middleware.ts
migrations_phase4_auth.sql
```

---

## ✨ Features Completados

✅ Email/Password Auth con Supabase  
✅ Google OAuth integration  
✅ Protección de rutas con middleware  
✅ Perfil de usuario + direcciones  
✅ Historial de órdenes  
✅ Checkout con dos métodos de pago  
✅ Validaciones con Zod  
✅ RLS policies para seguridad  

---

## 🚀 Deploy a Vercel

1. Push a Git:
   ```bash
   git add .
   git commit -m "Fase 4: Auth + Checkout Híbrido"
   git push
   ```

2. En Vercel:
   - Agregar variables de entorno (Google OAuth, etc.)
   - Deploy automático desde Git

3. En Supabase:
   - Actualizar redirect URLs de Google OAuth:
     - `https://jmraciones.vercel.app/auth/callback`

