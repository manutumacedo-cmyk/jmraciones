# JMRaciones

Tienda online de alimentos y productos para mascotas. Next.js 15 (App Router) +
Supabase (Postgres + Auth + Storage), pensado para correr con costo $0/mes en el
tier gratuito de Vercel + Supabase.

Checkout híbrido: el cliente paga con **MercadoPago** (automático) o coordina por
**WhatsApp** (transferencia o efectivo, confirmado a mano por el dueño desde el
panel de admin).

## Estado actual

En desarrollo activo. Fases completas o en curso:

- ✅ Catálogo de productos servido desde Supabase (marca, categoría, variantes,
  precio, stock, imagen o video por producto/ración)
- ✅ Auth: email/password + Google OAuth (Supabase Auth), sesión en cookies vía
  `@supabase/ssr` para que el middleware la lea server-side
- ✅ Carrito (Zustand) + checkout híbrido (MercadoPago / WhatsApp)
- ✅ Panel de administración: productos (CRUD, orden manual, activar/desactivar),
  órdenes (ver, confirmar, marcar pagada), banners (imagen o video, por
  posición), configuración del sitio (descuento de bienvenida, WhatsApp, datos
  bancarios, envío)
- ✅ Home rediseñada con banners por posición y sección de marcas
- ❌ WhatsApp bidireccional vía n8n — **descartado 2026-07-15**: el flujo real
  es un link `wa.me/<numero>?text=<mensaje>` pre-rellenado (ya implementado
  en `app/api/orders/whatsapp/route.ts`) + confirmación manual del dueño en
  `/admin/orders`. No vale la complejidad de automatizar esto con n8n.
- ⏳ Blog (estructura base, sin contenido)
- ⏳ QA sistemática y hardening pre-lanzamiento

## Bugs conocidos / notas de seguridad

### Corregido: webhook de n8n sin autenticación

`app/api/webhooks/n8n/route.ts` (recibe eventos como `mercadopago_payment_approved`
y actualiza el status de la orden) no validaba nada — estaba documentado
explícitamente como público. Cualquiera que encontrara la URL podía marcar
cualquier orden como pagada mandando un POST con un `order_id` chico
(secuencial, fácil de adivinar) sin que hubiera pago real. **Fix aplicado**:
el endpoint ahora exige el header `X-N8N-Webhook-Secret` con el valor de la
env var `N8N_WEBHOOK_SECRET`; si no coincide (o si la env var no está
configurada en el servidor), responde `401`. Nota: n8n quedó descartado como
integración activa (ver "Estado actual" arriba) — el endpoint sigue en el
repo, ya protegido, pero no se está construyendo nada nuevo sobre él.

### Corregido: open redirect en `/login` y `/callback`

`app/(auth)/login/page.tsx` y `app/(auth)/callback/page.tsx` leían un parámetro
`?redirect=` de la URL y lo pasaban sin validar a `router.push()`. Alguien podía
armar un link como `tusitio.com/login?redirect=https://sitio-falso.com` y, tras
un login legítimo, la víctima terminaba redirigida a un sitio de phishing.
**Fix aplicado**: ambas páginas ahora solo aceptan un path relativo interno
(empieza con `/`, no con `//`); cualquier otro valor cae a `/catalog` por
default.

### No es un bug: el flash de `*.supabase.co` durante el login con Google

Al iniciar sesión con Google vas a ver, un instante, la URL pasar por
`https://<project-ref>.supabase.co/auth/v1/authorize?...` antes de llegar a la
pantalla de consentimiento de Google y volver a la app. Esto es el
comportamiento estándar de Supabase Auth: Supabase actúa como intermediario del
flujo OAuth (`signInWithOAuth` redirige al endpoint `/auth/v1/authorize` de tu
propio proyecto Supabase, que redirige a Google, que redirige de vuelta a
Supabase, que redirige a `/callback` en tu dominio). No es una fuga de datos —
la `anon key` que viaja ahí es pública por diseño — pero sí puede resultar
confuso o generar desconfianza en el usuario porque muestra un dominio
`supabase.co` sin marca en medio de un flujo de tu app.

**Cómo eliminarlo del todo**: Supabase permite configurar un dominio de auth
personalizado (ej. `auth.jmraciones.com`) en lugar de `*.supabase.co`, pero esa
función requiere plan **Pro** de Supabase (no está disponible en el tier
gratuito que usa este proyecto). Mientras se use el free tier, el flash es
esperable y no requiere fix de código.

**Sí revisar en el dashboard de Supabase** (Authentication → URL Configuration):
que `Site URL` y `Redirect URLs` tengan **exactamente** el dominio de
producción (y `http://localhost:3000` para desarrollo) — si falta el dominio
correcto ahí, Supabase puede rechazar el callback o redirigir a una URL por
defecto que sí resulta confusa/rota.

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 15 (App Router), React 19, TypeScript |
| Estilos | TailwindCSS |
| Estado | Zustand (carrito) |
| Backend | API routes de Next.js |
| DB | Supabase (PostgreSQL) |
| Auth | Supabase Auth (email/password + Google OAuth) |
| Storage | Supabase Storage (banners, imágenes/videos de producto) |
| Validación | Zod |
| Hosting | Vercel (free tier) |
| WhatsApp | link `wa.me` pre-rellenado, sin automatización (n8n descartado) |

## Estructura del proyecto

```
app/
├── (auth)/              # login, signup, forgot-password, reset-password, check-email, callback
├── (protected)/         # account/settings, orders, profile — requieren sesión
├── admin/               # panel admin: banners, orders, products, settings
├── api/                 # API routes (admin/*, orders/*, products, settings, banners, user, webhooks)
├── catalog/, catalog/[slug]/
├── checkout/
├── blog/
└── page.tsx             # home

components/              # componentes React, planos (sin subcarpetas por dominio)
hooks/                   # useAuth, useCart, useProductLookup, useSiteSettings
lib/
├── utils.ts             # cn(), formatCurrency(), generateOrderCode()
├── auth-utils.ts        # schemas zod de auth + isValidEmail
├── admin-utils.ts       # schemas zod admin + requireAdmin/getAdminUser (chequeo server-side real)
├── auth-client.ts       # cliente Supabase para browser (@supabase/ssr)
├── supabase.ts          # cliente Supabase (server / admin)
├── database.types.ts    # tipos generados desde Supabase
├── types.ts
├── hooks/useAdminAuth.ts
└── migrations/          # migraciones SQL numeradas (001, 002, ...), aplicadas manualmente
                          # vía Supabase (no hay supabase/migrations/ con CLI todavía)
middleware.ts             # protección de rutas /admin vía sesión Supabase
```

Notas honestas sobre el estado del código:
- No hay `components/common/` ni módulos separados en `lib/` (formatters.ts,
  validators.ts, etc.) — hubo un intento de modularizar en julio, se revirtió,
  y hoy `lib/utils.ts` es la única fuente para esas utilidades.
- ESLint (`next/core-web-vitals`) y Vitest están configurados. Cobertura de
  tests hoy: utilidades de `lib/utils.ts` y `lib/auth-utils.ts` (formateo de
  moneda, generación de código de orden, y la validación anti open-redirect
  de `getSafeRedirect`). Todavía no hay tests de componentes ni e2e.

## Setup local

### Requisitos
- Node.js 18+
- Cuenta Supabase (proyecto en región `sa-east-1` recomendado, más cerca de Uruguay)
- Cuenta Google Cloud (para OAuth) — opcional si solo probás con email/password
- Cuenta MercadoPago (modo TEST) — opcional si solo probás el flujo WhatsApp

### 1. Clonar e instalar

```bash
git clone <url-de-este-repo>
cd JMRaciones
npm install
```

### 2. Crear proyecto en Supabase

1. [supabase.com](https://supabase.com) → New Project → región `sa-east-1`
2. Guardar `Project URL`, `anon public key` y `service_role key`
   (Settings → API)

### 3. Aplicar las migraciones

No hay `supabase/migrations/` con CLI todavía — las migraciones viven en
`lib/migrations/*.sql`, numeradas, y se aplican a mano en orden:

```bash
# Opción A: Supabase Dashboard → SQL Editor → pegar cada archivo en orden y ejecutar
# Opción B: Supabase CLI, ejecutando cada .sql contra la DB conectada
supabase link --project-ref <tu-project-ref>
for f in lib/migrations/*.sql; do supabase db execute -f "$f"; done
```

### 4. Variables de entorno

```bash
cp .env.example .env.local
```

Completar en `.env.local` (ver `.env.example` para la lista completa):

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key   # solo servidor, nunca exponer al cliente
```

El resto (Google OAuth, MercadoPago, número de WhatsApp) es opcional para
levantar el sitio localmente — completalo cuando quieras probar esos flujos
específicos (ver guías en `docs/`).

### 5. Google OAuth (opcional)

1. [Google Cloud Console](https://console.cloud.google.com) → nuevo proyecto
2. Habilitar Google Sign-In, crear credenciales OAuth 2.0
3. En **Authorized redirect URIs** agregar la URL de callback de Supabase:
   `https://<tu-project-ref>.supabase.co/auth/v1/callback`
4. En el dashboard de Supabase: Authentication → Providers → Google → pegar
   Client ID y Client Secret
5. En Authentication → URL Configuration: agregar `http://localhost:3000` (dev)
   y tu dominio de producción a **Redirect URLs**

Detalle completo: [`docs/setup-google-oauth.md`](docs/setup-google-oauth.md)

### 6. Correr el dev server

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

### Scripts disponibles

```bash
npm run dev          # dev server
npm run build        # build de producción
npm run start        # servir el build
npm run lint         # next lint (ESLint con next/core-web-vitals)
npm run type-check   # tsc --noEmit
npm run test         # vitest run
npm run test:watch   # vitest en modo watch
```

## Deploy a Vercel

```bash
npm install -g vercel
vercel
```

O conectar el repo de GitHub directo desde el dashboard de Vercel. En ambos
casos, cargar las mismas variables de `.env.local` en Project Settings →
Environment Variables (con las credenciales de **producción**, no las de TEST).

## Documentación adicional

- [`docs/setup-entorno-local.md`](docs/setup-entorno-local.md) — setup local detallado
- [`docs/setup-google-oauth.md`](docs/setup-google-oauth.md) — Google OAuth paso a paso
- [`docs/setup-mercadopago.md`](docs/setup-mercadopago.md) — integración MercadoPago
- [`docs/setup-n8n-workflow.md`](docs/setup-n8n-workflow.md) — histórico (n8n descartado, ver "Estado actual")
- [`docs/SECURITY-BEST-PRACTICES.md`](docs/SECURITY-BEST-PRACTICES.md) — buenas prácticas de seguridad
- [`docs/CREDENCIALES-CHECKLIST.md`](docs/CREDENCIALES-CHECKLIST.md) — checklist de manejo de credenciales
- [`docs/runbook-mantenimiento.md`](docs/runbook-mantenimiento.md) — runbook de mantenimiento
- [`CLAUDE.md`](CLAUDE.md) — contexto y convenciones del proyecto para Claude Code

## Seguridad

- RLS (Row Level Security) habilitado en las tablas de Supabase — cada usuario
  ve/edita solo sus propios datos; el rol admin se verifica **server-side**
  contra la columna `role` en la tabla de usuarios (nunca confiar en un chequeo
  de admin hecho solo en el cliente).
- `SUPABASE_SERVICE_ROLE_KEY` solo se usa en código server-side (API routes),
  nunca en un componente cliente ni en una variable `NEXT_PUBLIC_*`.
- `.env.local` está en `.gitignore` — nunca commitear credenciales reales.
- Antes de tocar auth, checkout o queries SQL directas: correr una revisión de
  seguridad del diff antes de mergear.

## Licencia

Proyecto propietario — JMRaciones, 2026. Todos los derechos reservados.
