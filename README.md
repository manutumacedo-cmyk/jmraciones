# JMRaciones E-commerce Platform

Tienda online de alimentos y productos para mascotas, construida con **Next.js 15**, **React 19**, **TypeScript**, **Supabase** y **TailwindCSS**.

## Fase 0-1: Setup Infra + Taxonomía (Actual)

**Estado**: ✅ Infraestructura base lista  
**Timeline**: Completado 2026-07-09

### ✅ Completado
- [x] Next.js 15 project setup con TypeScript
- [x] Supabase PostgreSQL schema (usuarios, productos, órdenes, etc.)
- [x] Environment variables template (.env.example)
- [x] Estructura de carpetas (app/, components/, lib/, hooks/, content/)
- [x] Configuration files (tsconfig, tailwind, postcss)
- [x] TypeScript types (lib/types.ts)
- [x] Supabase client initialization (lib/supabase.ts)
- [x] Utility functions (lib/utils.ts)
- [x] Home page + placeholder pages (catalog, blog)

### ⏳ Próximos Pasos

**Fase 2**: Catálogo Frontend  
**Fase 3**: Blog + Auth Base  
**Fase 4**: Checkout Híbrido (MercadoPago + WhatsApp)  
**Fase 5**: Admin Panel  
**Fase 6**: WhatsApp Bidireccional  
**Fase 7-8**: QA + Deploy a Producción  

## Stack Tecnológico

| Aspecto | Herramienta | Versión |
|---------|-----------|---------|
| Frontend | Next.js | 15.0 |
| UI Library | React | 19.0 |
| Language | TypeScript | 5.3+ |
| Styling | TailwindCSS | 3.4+ |
| Database | Supabase (PostgreSQL) | Cloud |
| Auth | Supabase Auth | Google OAuth |
| State Management | Zustand | 4.5+ |
| Form Validation | React Hook Form + Zod | Latest |
| Hosting | Vercel | Free tier |
| CI/CD | GitHub + Vercel | Auto-deploy |

## Setup Local

### Requisitos
- Node.js 18+ 
- npm o pnpm
- Cuenta Supabase
- Cuenta Vercel (para deploy)

### 1. Clonar y Instalar

```bash
git clone <repo-url>
cd JMRaciones
npm install
```

### 2. Configurar Supabase

#### 2.1 Crear Proyecto Supabase
1. Ve a [supabase.com](https://supabase.com)
2. Crea un nuevo proyecto
3. Selecciona región: **São Paulo** (más cercana a Uruguay)
4. Guarda la URL y anon key

#### 2.2 Aplicar Schema
```bash
# Opción A: Via Supabase CLI (recomendado)
npm install -g supabase
supabase link --project-id your-project-id
supabase db push

# Opción B: Via Supabase Dashboard
# Ir a SQL Editor → New Query → Copiar contenido de lib/schema.sql → Run
```

#### 2.3 Generar TypeScript Types
```bash
supabase gen types typescript --project-id your-project-id > lib/database.types.ts
```

### 3. Variables de Entorno

Copia `.env.example` a `.env.local` y completa con tus credenciales:

```bash
cp .env.example .env.local
```

Edita `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 4. Ejecutar Dev Server

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Estructura de Carpetas

```
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Home page
│   ├── catalog/                 # Catálogo (Fase 2)
│   ├── blog/                    # Blog (Fase 3)
│   └── api/                     # API routes
│
├── components/                   # React components
│   ├── ui/                      # shadcn/ui components
│   ├── layout/                  # Header, Footer, Sidebar
│   ├── catalog/                 # Product cards, filters
│   ├── cart/                    # Cart components
│   ├── checkout/                # Checkout flow
│   ├── auth/                    # Auth forms
│   └── admin/                   # Admin panel
│
├── hooks/                        # Custom React hooks
│   ├── useAuth.ts               # Auth context
│   ├── useCart.ts               # Cart Zustand store
│   └── useProduct.ts            # Product data fetching
│
├── lib/
│   ├── supabase.ts              # Supabase client
│   ├── supabase-admin.ts        # Admin client (server)
│   ├── types.ts                 # TypeScript type definitions
│   ├── database.types.ts        # Auto-generated from Supabase
│   ├── utils.ts                 # Utility functions
│   └── schema.sql               # Database schema
│
├── content/
│   └── blog/                    # MDX blog articles
│
├── public/                      # Static assets
│
├── .env.example                 # Environment template
├── .env.local                   # (gitignored) Your local env vars
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── next.config.ts
└── README.md
```

## Roadmap (8 Fases)

### Fase 0-1: Setup Infra + Taxonomía ✅
- Crear proyecto Next.js
- Conectar Supabase + schema
- Setup auth credentials
- Deploy inicial a Vercel

### Fase 2: Catálogo Frontend
- Crear ProductCard, FilterBar componentes
- GET `/api/products` endpoint
- Página `/catalog` con filtros por marca/especie/etapa

### Fase 3: Blog
- Setup MDX
- Crear artículos de ejemplo
- Página `/blog` y `/blog/[slug]`

### Fase 4: Checkout Híbrido
- MercadoPago integration
- WhatsApp option
- Descuento de bienvenida

### Fase 5: Admin Panel
- Dashboard con stats
- Products CRUD
- Orders management
- Settings page

### Fase 6: WhatsApp Bidireccional
- n8n workflow integration
- WhatsApp Business API (optional)

### Fase 7: Pre-lanzamiento
- QA sistemático
- Security review
- Performance optimization

### Fase 8: Deploy + Mantenimiento
- Deploy a producción (Vercel)
- Monitoring setup
- Soporte continuo

## Desarrollo

### Linter & Type Check

```bash
npm run lint          # ESLint
npm run type-check    # TypeScript check
```

### Build para Producción

```bash
npm run build
npm start
```

## Seguridad

### RLS (Row Level Security)
- ✅ Habilitado en todas las tablas
- Usuarios solo pueden ver/editar sus datos
- Admin tiene acceso completo

### Environment Variables
- Almacenar credenciales en `.env.local` (nunca comitear)
- Service Role Key solo en servidor (SUPABASE_SERVICE_ROLE_KEY)
- Anon Key puede ser pública (NEXT_PUBLIC_*)

### Validación
- Server-side: Supabase RLS + validación SQL
- Client-side: React Hook Form + Zod schemas

## Deployment a Vercel

```bash
# 1. Push a GitHub
git add .
git commit -m "Fase 0-1: Setup infra"
git push

# 2. Conectar Vercel
# - Ir a vercel.com
# - Importar repo
# - Agregar env vars (NEXT_PUBLIC_SUPABASE_URL, etc.)
# - Deploy automático en cada push

# O via CLI:
npm install -g vercel
vercel
```

## MercadoPago Setup (Fase 4)

1. Crear cuenta en [mercadopago.com](https://mercadopago.com)
2. Obtener credenciales de TEST
3. Guardar en env vars:
   - `NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY`
   - `MERCADOPAGO_ACCESS_TOKEN`

## Google OAuth Setup (Fase 4)

1. Ir a [Google Cloud Console](https://console.cloud.google.com)
2. Crear nuevo proyecto
3. Habilitar Google Sign-In API
4. Crear OAuth 2.0 credentials
5. Guardar en `.env.local`:
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`

## n8n Webhook Setup (Fase 5)

1. Crear cuenta en [n8n.cloud](https://n8n.cloud)
2. Crear workflow: "order created → send WhatsApp"
3. Generar webhook URL
4. Guardar en env var: `N8N_WEBHOOK_URL`

## Documentación Adicional

- [`docs/setup-entorno-local.md`](docs/setup-entorno-local.md) - Setup detallado con Docker
- [`docs/setup-google-oauth.md`](docs/setup-google-oauth.md) - Google OAuth step-by-step
- [`docs/setup-mercadopago.md`](docs/setup-mercadopago.md) - MercadoPago integration
- [`docs/setup-n8n-workflow.md`](docs/setup-n8n-workflow.md) - n8n automation
- [`CLAUDE.md`](CLAUDE.md) - Instrucciones para Claude Code
- [`modelo-datos-producto.md`](modelo-datos-producto.md) - Modelo de datos

## Troubleshooting

### Error: "Missing Supabase credentials"
- ✅ Verificar `.env.local` tiene `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- ✅ Reiniciar dev server después de cambiar env vars

### Error: "Could not create project because of npm naming restrictions"
- ✅ Usar minúsculas en `package.json` name

### Error: "Auth session not persisted"
- ✅ Verificar RLS policies en Supabase dashboard
- ✅ Verificar `SUPABASE_SERVICE_ROLE_KEY` está configurada (server-only)

## Contribuciones

Este proyecto es principalmente desarrollado para JMRaciones. Para cambios/features:
1. Crear issue describiendo la feature
2. Crear PR con cambios
3. Pasar code-review + security-review antes de mergear

## Licencia

Propietario: JMRaciones  
Año: 2026  
Todos los derechos reservados.

---

**Última actualización**: 2026-07-09  
**Versión**: 0.1.0 (Fase 0-1)  
**Siguiente fase**: Fase 2 - Catálogo Frontend
