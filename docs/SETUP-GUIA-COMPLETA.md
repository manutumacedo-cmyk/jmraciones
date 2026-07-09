# Setup Completo - JMRaciones Next.js + Supabase

Guía step-by-step para configurar el ambiente local de JMRaciones (Fase 0-1).

## Tabla de Contenidos

1. [Requisitos](#requisitos)
2. [Crear Supabase Project](#crear-supabase-project)
3. [Setup Ambiente Local](#setup-ambiente-local)
4. [Verificar Conexión](#verificar-conexión)
5. [Primeros Pasos](#primeros-pasos)

---

## Requisitos

### Software (Instalar)
- **Node.js 18+**: [nodejs.org](https://nodejs.org)
- **Git**: [git-scm.com](https://git-scm.com)
- **VS Code** (opcional pero recomendado): [code.visualstudio.com](https://code.visualstudio.com)

Verifica instalación:
```bash
node --version    # v18.x.x o mayor
npm --version     # v9.x.x o mayor
git --version     # git version x.x.x
```

### Cuentas (Crear)
1. **Supabase**: Ir a [supabase.com](https://supabase.com) → Sign Up gratis
2. **GitHub** (opcional): [github.com](https://github.com) → Sign Up

---

## Crear Supabase Project

### Paso 1: Login en Supabase

1. Abre [app.supabase.com](https://app.supabase.com)
2. Sign up con Email o GitHub
3. Verifica tu email

### Paso 2: Crear Nuevo Proyecto

1. Click "New Project" en dashboard
2. Completa:
   - **Organization**: (crear una nueva o usar default)
   - **Project Name**: `jmraciones`
   - **Database Password**: Crea uno fuerte (ej: `PsswdJMR2026!@#`)
   - **Region**: Selecciona `São Paulo (aws-sa-east-1)`
   - **Pricing**: `Free` (suficiente para MVP)
3. Click "Create new project"
4. Espera ~1 minuto a que se inicialice

### Paso 3: Copiar Credenciales

Una vez creado, ve a **Settings → API**:

Copia y guarda en lugar seguro:
- **Project URL**: `https://xxxxxx.supabase.co`
- **Anon Key**: (la que dice "anon/public")
- **Service Role Key**: (la que dice "service_role")

### Paso 4: Aplicar Schema

#### Opción A: Supabase CLI (Recomendado)

```bash
# 1. Instalar CLI
npm install -g supabase

# 2. Link con tu proyecto
supabase link --project-id your-project-id

# (Te pedirá el Service Role Key, cópialo cuando lo pida)

# 3. Aplicar schema
supabase db push

# 4. Generar TypeScript types
supabase gen types typescript --project-id your-project-id > lib/database.types.ts
```

#### Opción B: Dashboard Manual

1. En Supabase Dashboard → SQL Editor
2. Click "New Query"
3. Copy-paste contenido completo de: `lib/schema.sql`
4. Click "Run"
5. Espera a que se ejecute (sin errores)

**Resultado esperado**: Tablas creadas en Supabase ✅

---

## Setup Ambiente Local

### Paso 1: Clonar el Repo

```bash
cd tu/carpeta/de/proyectos
git clone <repo-url> JMRaciones
cd JMRaciones
```

### Paso 2: Crear `.env.local`

```bash
# Crear archivo desde template
cp .env.example .env.local

# Abrir en editor (VS Code, Notepad++, etc.)
# En Windows:
code .env.local

# En Mac/Linux:
nano .env.local
```

### Paso 3: Completar Credenciales

Edita `.env.local` y reemplaza los valores con los tuyos de Supabase:

```env
# Supabase - REQUERIDO para desarrollo
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Las siguientes son para Fase 4+, puedes dejar como están por ahora
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=TEST-your-public-key-here
MERCADOPAGO_ACCESS_TOKEN=TEST-your-access-token-here
ADMIN_WHATSAPP_NUMBER=+598xxxxxxxxx
N8N_WEBHOOK_URL=https://mmacedo138.app.n8n.cloud/webhook/your-path
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**⚠️ IMPORTANTE**: 
- NO comitear `.env.local` (ya está en `.gitignore`)
- Cada dev debe crear su propio `.env.local`

### Paso 4: Instalar Dependencias

```bash
npm install
```

Espera ~3 minutos. Si ves errores al final, prueba:
```bash
npm install --legacy-peer-deps
```

### Paso 5: Ejecutar Dev Server

```bash
npm run dev
```

Deberías ver:
```
> jmraciones-nextjs@0.1.0 dev
> next dev

  ▲ Next.js 15.0.0
  - Local:        http://localhost:3000

Ready in X.XXs
```

### Paso 6: Verificar en Navegador

Abre [http://localhost:3000](http://localhost:3000)

Deberías ver:
- Página "JMRaciones" con título
- Nav con links "Catálogo" y "Blog"
- 3 tarjetas (Perros, Gatos, Calidad)
- Botones "Ir al Catálogo" y "Leer Blog"

✅ Si todo se ve así, tu setup está correcto.

---

## Verificar Conexión

### Test 1: Supabase Conectado

En tu navegador (F12 → Console):

```javascript
// Pega esto en la consola:
import { supabase } from '/lib/supabase.js';
const { data } = await supabase.from('categories').select('*');
console.log(data);
```

Deberías ver:
```javascript
[
  { id: 1, slug: "perros", name: "Perros", ... },
  { id: 2, slug: "gatos", name: "Gatos", ... },
  { id: 3, slug: "otros", name: "Otros", ... }
]
```

Si ves esto: ✅ Conexión Supabase OK

### Test 2: TypeScript

```bash
npm run type-check
```

No debe haber errores. Si hay:
```bash
npm run type-check 2>&1 | head -20  # ver primeros errores
```

### Test 3: Lint

```bash
npm run lint
```

No debe haber errores críticos (warnings OK).

---

## Primeros Pasos de Desarrollo

### Estructura del Proyecto

```
JMRaciones/
├── app/               # Next.js App Router
│   ├── page.tsx       # Home (inicio del proyecto)
│   ├── catalog/       # Fase 2: Catálogo
│   ├── blog/          # Fase 3: Blog
│   └── api/           # API Routes (Fase 2+)
├── components/        # React components (vacío por ahora)
├── hooks/             # Custom hooks (vacío por ahora)
├── lib/
│   ├── supabase.ts    # Cliente Supabase
│   ├── types.ts       # TypeScript types
│   ├── utils.ts       # Funciones helper
│   └── schema.sql     # Schema de DB
├── .env.local         # ⚠️ NO comitear
├── package.json
└── README.md
```

### Próximo Milestone: Fase 2

Cuando estés listo para comenzar Fase 2 (Catálogo):

```bash
# Crear rama
git checkout -b feature/fase-2-catalog

# Hacer cambios en app/catalog/
# Crear api/products route
# Agregar ProductCard component
# etc...

# Cuando termines:
git add .
git commit -m "Fase 2: Catalog with filters"
git push origin feature/fase-2-catalog

# En GitHub: abrir Pull Request
```

### Debugging

Si algo no funciona:

1. **Revisar consola del navegador** (F12 → Console) - errores en rojo
2. **Revisar terminal** donde corres `npm run dev` - errores en amarillo
3. **Reiniciar dev server**: Ctrl+C y `npm run dev` nuevamente
4. **Borrar `.next/`**: `rm -r .next && npm run dev`
5. **Reinstalar deps**: `rm -rf node_modules && npm install`

### Comandos Útiles

```bash
npm run dev        # Start dev (el que siempre usarás)
npm run build      # Build para producción
npm start          # Run production build
npm run lint       # Check linting
npm run type-check # Check TypeScript
npm run clean      # Limpiar (opcional)
```

---

## ¿Ya está todo? ¿Ahora qué?

✅ Si completaste todos los pasos:
1. Dev server corriendo sin errores
2. Página home carga correctamente
3. Conexión a Supabase verificada
4. No hay errores en consola/terminal

**Entonces estás listo para Fase 2: Catálogo Frontend**

Próximos cambios en Fase 2:
- Crear GET `/api/products` endpoint
- Diseñar ProductCard component
- Crear página `/catalog` con filtros
- Agregar productos de ejemplo

¡Buena suerte! 🚀

---

## Troubleshooting Rápido

| Error | Solución |
|-------|----------|
| `Cannot find module 'next'` | `npm install` |
| `Missing Supabase URL` | Revisar `.env.local` existe y tiene variables |
| `Port 3000 already in use` | `npm run dev -- -p 3001` (usa 3001) |
| `ENOENT: no such file` | Correr desde raíz: `cd JMRaciones` |
| `Unexpected token in JSON` | `.env.local` tiene error de formato |

¿Más dudas? Revisar `README.md` o `docs/setup-entorno-local.md`
