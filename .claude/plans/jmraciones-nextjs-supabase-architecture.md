# Plan Arquitectónico: JMRaciones Next.js + Supabase

**Versión**: 1.0  
**Fecha**: 2026-07-04  
**Stack**: Next.js 15 + React 19 + TypeScript + Supabase + Vercel  
**Timeline**: 4-6 semanas (8 fases)  
**Costo**: $0/mes (Vercel + Supabase free tier)

---

## 1. Modelo de Datos (Supabase PostgreSQL)

### Tablas Core

#### `users`
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR UNIQUE NOT NULL,
  full_name VARCHAR,
  phone VARCHAR,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  -- Auth via Supabase Auth (id = auth.uid)
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
);
```

#### `categories`
```sql
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  slug VARCHAR UNIQUE NOT NULL, -- "perros", "gatos"
  name VARCHAR NOT NULL,
  description TEXT,
  image_url VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### `brands`
```sql
CREATE TABLE brands (
  id SERIAL PRIMARY KEY,
  slug VARCHAR UNIQUE NOT NULL, -- "royal-canin", "purina"
  name VARCHAR NOT NULL,
  logo_url VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### `attributes` (global)
```sql
CREATE TABLE attributes (
  id SERIAL PRIMARY KEY,
  key VARCHAR UNIQUE NOT NULL, -- "especie", "etapa-de-vida", "peso", "talla"
  label VARCHAR NOT NULL,
  type VARCHAR NOT NULL, -- "select", "text"
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### `attribute_values` (valores predefinidos)
```sql
CREATE TABLE attribute_values (
  id SERIAL PRIMARY KEY,
  attribute_id INT NOT NULL REFERENCES attributes(id),
  value VARCHAR NOT NULL,
  slug VARCHAR NOT NULL,
  UNIQUE(attribute_id, value)
);
```

#### `products`
```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  slug VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  description TEXT,
  category_id INT NOT NULL REFERENCES categories(id),
  brand_id INT REFERENCES brands(id),
  base_price DECIMAL(10, 2) NOT NULL,
  image_url VARCHAR,
  sku VARCHAR UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### `product_variants`
```sql
CREATE TABLE product_variants (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL, -- "Perro Adulto - 15kg"
  price DECIMAL(10, 2) NOT NULL,
  stock INT DEFAULT 0,
  attributes JSONB, -- { "especie": "perro", "etapa-de-vida": "adulto", "peso": "15kg" }
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### `carts`
```sql
CREATE TABLE carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_id VARCHAR, -- para guests
  items JSONB, -- [{ variant_id, quantity, price }]
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### `orders`
```sql
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  order_code VARCHAR UNIQUE NOT NULL, -- "ORD-001234"
  user_id UUID REFERENCES users(id),
  status VARCHAR DEFAULT 'pending_payment', -- pending_payment, confirmed, paid, shipped, delivered, cancelled
  total DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  discount_applied DECIMAL(10, 2) DEFAULT 0,
  payment_method VARCHAR, -- "mercadopago", "whatsapp"
  mp_payment_id VARCHAR, -- ID de MercadoPago si aplica
  whatsapp_confirmed BOOLEAN DEFAULT FALSE,
  shipping_address TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### `order_items`
```sql
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id INT NOT NULL REFERENCES product_variants(id),
  quantity INT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  total DECIMAL(10, 2) NOT NULL
);
```

#### `discounts`
```sql
CREATE TABLE discounts (
  id SERIAL PRIMARY KEY,
  code VARCHAR UNIQUE NOT NULL, -- "WELCOME10", auto-generated por sistema
  type VARCHAR DEFAULT 'welcome', -- "welcome", "seasonal", "code"
  percentage INT, -- 10
  fixed_amount DECIMAL(10, 2),
  max_uses INT DEFAULT 1, -- para welcome
  used_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  valid_from TIMESTAMP,
  valid_until TIMESTAMP
);
```

#### `settings`
```sql
CREATE TABLE settings (
  id SERIAL PRIMARY KEY,
  key VARCHAR UNIQUE NOT NULL, -- "welcome_discount_enabled", "welcome_discount_percent", "admin_whatsapp"
  value VARCHAR NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Índices Clave
```sql
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_brand ON products(brand_id);
CREATE INDEX idx_variants_product ON product_variants(product_id);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
```

---

## 2. Estructura del Proyecto (Next.js App Router)

```
jmraciones/
├── app/
│   ├── layout.tsx              # Root layout (auth provider, nav)
│   ├── page.tsx                # Home
│   ├── (public)/
│   │   ├── catalog/
│   │   │   ├── page.tsx        # Listing con filtros
│   │   │   └── [slug]/
│   │   │       └── page.tsx    # Product detail
│   │   ├── blog/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/
│   │   │       └── page.tsx
│   │   ├── cart/
│   │   │   └── page.tsx        # Carrito (side sheet + checkout)
│   │   └── checkout/
│   │       └── page.tsx        # Payment options (MercadoPago / WhatsApp)
│   │
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── signup/
│   │   │   └── page.tsx
│   │   └── auth-callback/
│   │       └── route.ts        # Google OAuth callback
│   │
│   ├── (admin)/
│   │   ├── dashboard/
│   │   │   ├── page.tsx        # Orders, stats
│   │   │   ├── products/
│   │   │   │   ├── page.tsx    # CRUD productos
│   │   │   │   └── [id]/edit/page.tsx
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx    # Lista órdenes
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── settings/
│   │   │   │   └── page.tsx    # Descuentos, WhatsApp, etc
│   │   │   └── layout.tsx      # Admin guard + sidebar
│   │   └── ...
│   │
│   ├── api/
│   │   ├── auth/
│   │   │   ├── callback/route.ts       # Google OAuth callback
│   │   │   ├── logout/route.ts
│   │   │   └── me/route.ts             # Get current user
│   │   ├── products/
│   │   │   ├── route.ts                # GET /api/products (filtros)
│   │   │   │                           # POST /api/products (admin)
│   │   │   └── [id]/route.ts           # GET/PATCH/DELETE
│   │   ├── cart/
│   │   │   ├── route.ts                # GET cart, POST add-to-cart
│   │   │   └── checkout/route.ts       # POST checkout (crear orden)
│   │   ├── orders/
│   │   │   ├── route.ts                # GET /api/orders (lista usuario)
│   │   │   └── [id]/route.ts           # GET order detail
│   │   ├── webhooks/
│   │   │   ├── mercadopago/route.ts    # MercadoPago IPN
│   │   │   └── n8n/route.ts            # n8n triggers (future)
│   │   └── settings/
│   │       └── route.ts                # GET/POST admin settings
│   │
│   └── error.tsx, not-found.tsx, ...
│
├── components/
│   ├── ui/
│   │   ├── Button.tsx          # shadcn/ui
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Badge.tsx
│   │   ├── Dialog.tsx          # Cart side sheet, confirmations
│   │   └── ...
│   ├── layout/
│   │   ├── Header.tsx          # Nav + auth status
│   │   ├── Footer.tsx
│   │   └── AdminSidebar.tsx
│   ├── catalog/
│   │   ├── ProductCard.tsx     # Tarjeta en listado
│   │   ├── ProductDetail.tsx
│   │   ├── FilterBar.tsx       # Marca, especie, etapa, peso
│   │   └── ProductGrid.tsx
│   ├── cart/
│   │   ├── CartSummary.tsx     # Item count en header
│   │   ├── CartSheet.tsx       # Side sheet con items
│   │   └── CartItem.tsx
│   ├── checkout/
│   │   ├── CheckoutForm.tsx
│   │   ├── PaymentOptions.tsx  # MercadoPago / WhatsApp
│   │   ├── MercadoPagoButton.tsx
│   │   └── WhatsAppButton.tsx
│   ├── auth/
│   │   ├── GoogleButton.tsx
│   │   └── AuthForm.tsx
│   ├── admin/
│   │   ├── ProductForm.tsx     # CRUD producto
│   │   ├── OrderCard.tsx       # Orden con acciones
│   │   ├── SettingsForm.tsx    # Descuentos, WhatsApp
│   │   └── StatsCard.tsx
│   └── common/
│       ├── Loading.tsx
│       ├── ErrorBoundary.tsx
│       └── ...
│
├── lib/
│   ├── supabase.ts             # Cliente Supabase
│   ├── supabase-admin.ts       # Admin client (server-only)
│   ├── auth.ts                 # Helper funciones auth
│   ├── api-client.ts           # Fetch wrapper
│   ├── utils.ts                # Utilidades generales
│   ├── schema.sql              # Migraciones SQL
│   └── types.ts                # TypeScript types
│
├── hooks/
│   ├── useAuth.ts              # Context/hook de auth
│   ├── useCart.ts              # Zustand store para carrito
│   ├── useProduct.ts           # Data fetching productos
│   └── ...
│
├── context/
│   └── AuthContext.tsx         # Wrap app con auth
│
├── content/
│   └── blog/
│       ├── articulo-1.mdx
│       ├── articulo-2.mdx
│       └── ...
│
├── public/
│   ├── images/
│   └── ...
│
├── .env.local                  # Supabase URL, Anon Key, etc
├── .env.example
├── .gitignore
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── package.json
└── README.md
```

---

## 3. Variables de Entorno (`.env.local`)

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...  # Server-only

# Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxx

# MercadoPago
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=TEST-xxxxx
MERCADOPAGO_ACCESS_TOKEN=TEST-xxxxx

# n8n (Fase 5)
N8N_WEBHOOK_URL=https://mmacedo138.app.n8n.cloud/webhook/...

# Admin WhatsApp (Fase 5)
ADMIN_WHATSAPP_NUMBER=+598xxxxxxxxx
```

---

## 4. Componentes Principales (React)

### 4.1 Auth Flow

**Supabase Auth + Google OAuth**:
- `lib/auth.ts` → helper para signUp/signIn/signOut
- `components/auth/GoogleButton.tsx` → botón con Google
- `app/(auth)/login/page.tsx` → página login
- `hooks/useAuth.ts` → context para acceso global

### 4.2 Catálogo

**ProductCard.tsx**:
```tsx
export function ProductCard({ product, variant }) {
  return (
    <Card>
      <img src={product.image_url} alt={product.name} />
      <h3>{product.name}</h3>
      <p className="text-sm text-gray-600">{product.brand?.name}</p>
      <div className="flex gap-2">
        {/* Mostrar atributos: etapa, peso, talla */}
        <Badge>{variant.attributes.especie}</Badge>
        <Badge>{variant.attributes["etapa-de-vida"]}</Badge>
      </div>
      <div className="flex justify-between items-center mt-4">
        <span className="text-lg font-bold">${variant.price}</span>
        <Button onClick={() => addToCart(variant)}>Agregar</Button>
      </div>
    </Card>
  );
}
```

**FilterBar.tsx**:
```tsx
// GET /api/products?brand=royal-canin&especie=perro&etapa=adulto&peso=15kg
// Refetch automáti co con URL params
```

### 4.3 Carrito (Zustand)

**hooks/useCart.ts**:
```tsx
export const useCart = create((set) => ({
  items: [],
  addItem: (variant, quantity) => { /* ... */ },
  removeItem: (variantId) => { /* ... */ },
  updateQuantity: (variantId, quantity) => { /* ... */ },
  clear: () => { /* ... */ },
  total: (state) => state.items.reduce(...),
}));
```

**CartSheet.tsx**: Side sheet (Radix UI Dialog) con items + botón checkout.

### 4.4 Checkout Híbrido

**PaymentOptions.tsx**:
```tsx
export function PaymentOptions({ total, discountCode }) {
  return (
    <div className="space-y-4">
      <Button variant="primary" onClick={() => handleMercadoPago()}>
        💳 Pagar con MercadoPago
      </Button>
      <Button variant="secondary" onClick={() => handleWhatsApp()}>
        📱 Coordinar por WhatsApp
      </Button>
    </div>
  );
}
```

**Flujo MercadoPago**:
1. Usuario hace click → POST `/api/checkout` { items, userEmail }
2. Backend crea orden con status = "pending_payment"
3. Retorna preference ID a Supabase MP SDK
4. Usuario es redirigido a MP
5. MP retorna a webhook `/api/webhooks/mercadopago`
6. Webhook actualiza orden status → "paid"
7. Correo automático a cliente + admin (n8n, Fase 5)

**Flujo WhatsApp**:
1. Usuario hace click → POST `/api/checkout` { items, userEmail, paymentMethod: "whatsapp" }
2. Backend crea orden con status = "pending_payment"
3. Retorna WhatsApp link: `https://wa.me/+598xxxx?text=...`
4. Usuario abre WhatsApp, envía mensaje al dueño
5. Dueño confirma en admin panel → status = "confirmed"
6. Dueño marca pagado en admin → status = "paid"
7. Correo a cliente (n8n, Fase 5)

### 4.5 Admin Panel

**Dashboard.tsx**: Stats, últimas órdenes, acciones rápidas.

**Products CRUD**:
- GET `/api/products` → tabla con paginación
- POST `/api/products` → crear producto + variantes
- PATCH `/api/products/[id]` → editar
- DELETE → soft delete (is_active = false)

**Orders List**:
- GET `/api/orders` (admin)
- Ver status, totales, cliente
- Acciones: "Confirmar" (WhatsApp), "Marcar pagado", "Cancelar"

**Settings**:
- Descuento de bienvenida: ON/OFF + %
- Teléfono WhatsApp de empresa (Fase 5)
- Datos de contacto

---

## 5. API Routes (Next.js)

### Authentication
```
POST   /api/auth/callback          ← Google OAuth
POST   /api/auth/logout
GET    /api/auth/me                ← Current user + role
```

### Products
```
GET    /api/products               ← Filtros: ?brand=...&especie=...&etapa=...
POST   /api/products               ← Crear (admin)
GET    /api/products/[id]
PATCH  /api/products/[id]          ← Editar (admin)
DELETE /api/products/[id]          ← Soft delete (admin)
```

### Variants
```
GET    /api/products/[id]/variants ← Por producto
POST   /api/products/[id]/variants ← Crear variante (admin)
PATCH  /api/variants/[id]
DELETE /api/variants/[id]
```

### Cart
```
GET    /api/cart                   ← Get user cart
POST   /api/cart/items             ← Add item
PATCH  /api/cart/items/[id]        ← Update qty
DELETE /api/cart/items/[id]        ← Remove
```

### Orders
```
POST   /api/cart/checkout          ← Crear orden + payment
GET    /api/orders                 ← User's orders
GET    /api/orders/[id]            ← Detail
PATCH  /api/orders/[id]            ← Marcar pagado (admin)
```

### Admin Settings
```
GET    /api/settings               ← Leer configs
POST   /api/settings               ← Guardar (admin)
```

### Webhooks
```
POST   /api/webhooks/mercadopago   ← IPN de MP
POST   /api/webhooks/n8n           ← Triggers desde n8n (Fase 5)
```

---

## 6. Flujos Principales

### 6.1 Registro de Cliente (Sign Up)

1. Usuario en `/signup` → ingresa email/password + Google button
2. `GoogleButton` → Supabase Auth con Google
3. Callback en `/api/auth/callback` → crear `users` row
4. Guardar en AuthContext
5. Redirect a `/catalog`

### 6.2 Browse Catálogo

1. GET `/catalog` → ProductGrid
2. FilterBar → actualiza URL params
3. ProductGrid hace GET `/api/products?brand=...&etapa=...`
4. Renderiza ProductCards
5. Click en card → `/catalog/[slug]`
6. ProductDetail renderiza variantes
7. "Agregar al carrito" → actualiza Zustand cart + visual feedback

### 6.3 Checkout

**Flujo completo**:
1. Usuario ve carrito (CartSheet)
2. Aplica descuento de bienvenida (si es primer pedido)
3. Click "Ir a checkout" → `/checkout`
4. Elige: MercadoPago o WhatsApp
5. Si MercadoPago:
   - POST `/api/cart/checkout` { items, paymentMethod: "mercadopago" }
   - Backend crea orden, retorna MP preference
   - Usuario redirigido a MP
   - MP retorna POST a webhook `/api/webhooks/mercadopago`
   - Status actualizado a "paid"
6. Si WhatsApp:
   - POST `/api/cart/checkout` { items, paymentMethod: "whatsapp" }
   - Backend crea orden con status = "pending_payment"
   - Frontend abre WhatsApp link pre-rellenado
   - Dueño lo confirma en admin

### 6.4 Admin Workflow

1. Dueño logea en `/admin` (role: admin)
2. Ve dashboard con stats + últimas órdenes
3. En Orders:
   - Si status = "pending_payment" (WhatsApp): botón "Confirmar" → status = "confirmed"
   - Si status = "confirmed": botón "Marcar pagado" → status = "paid"
   - Si status = "paid": ver detalles, preparar envío
4. En Products: agregar/editar productos y variantes
5. En Settings: ajustar descuento, WhatsApp, etc

---

## 7. Roadmap (4-6 semanas)

### **Semana 1: Fase 0-1 — Setup + Schema**
- [ ] Crear repo Next.js 15 en GitHub
- [ ] Conectar Supabase (crear proyecto cloud)
- [ ] Correr migraciones SQL (schema.sql)
- [ ] Setup env vars locales
- [ ] Crear carpeta estructura (app/, components/, lib/)
- [ ] Setup Supabase Auth (Google OAuth credentials)
- [ ] Deploy inicial a Vercel (empty app)

**Deliverable**: Repo con infra lista, Supabase conectado, Vercel pipeline working.

---

### **Semana 2: Fase 1-2 — Catálogo Frontend**
- [ ] Crear tabla `categories`, `brands`, `attributes`, `attribute_values`
- [ ] Importar datos de `JMRACIONES A - Precios y Descuentos.pdf` (conversión a SQL)
- [ ] ProductCard, FilterBar, ProductGrid componentes
- [ ] GET `/api/products` endpoint (con filtros)
- [ ] Página `/catalog` y `/catalog/[slug]`
- [ ] Styling con TailwindCSS + shadcn/ui

**Deliverable**: Catálogo browseable con filtros por marca/especie/etapa.

---

### **Semana 3: Fase 2 — Carrito + Comenzar Auth**
- [ ] Zustand store para carrito
- [ ] CartSheet, CartItem, CartSummary componentes
- [ ] Add-to-cart logic + localStorage fallback
- [ ] Iniciar Supabase Auth setup
- [ ] Crear páginas `/login` y `/signup`
- [ ] GoogleButton funcionando
- [ ] AuthContext provider

**Deliverable**: Carrito local funcional. Auth Supabase ready (sin checkout aún).

---

### **Semana 4: Fase 3 — Blog + Checkout Base**
- [ ] Setup MDX en `/content/blog`
- [ ] Crear 2-3 artículos de ejemplo (cuidado de mascotas)
- [ ] Página `/blog` y `/blog/[slug]`
- [ ] PaymentOptions component (UI para elegir MercadoPago o WhatsApp)
- [ ] Comenzar POST `/api/cart/checkout` (crear orden en DB)
- [ ] Supabase Auth fully integrated

**Deliverable**: Blog online. Checkout form básico (sin pagos reales aún).

---

### **Semana 5: Fase 4 — Checkout Híbrido Real**
- [ ] MercadoPago SDK integration
  - POST `/api/cart/checkout` crea orden + retorna preference
  - Webhook `/api/webhooks/mercadopago` maneja IPN
  - Status = "paid" cuando MP confirma
- [ ] WhatsApp button
  - Genera enlace pre-rellenado con código pedido + detalles
  - Orden creada con status = "pending_payment"
- [ ] Descuento de bienvenida (validar si primer pedido)
- [ ] Email templates (confirmar uso n8n después)

**Deliverable**: Checkout funcional con ambas opciones (MercadoPago + WhatsApp).

---

### **Semana 6: Fase 5 — Admin Panel + WhatsApp Empresa**
- [ ] Admin guard (middleware, role check)
- [ ] Dashboard: stats, últimas órdenes, sell-through
- [ ] Products CRUD (crear, editar, deletear)
- [ ] Orders list (filtrar por status)
  - "Confirmar" (WhatsApp pending → confirmed)
  - "Marcar pagado" (confirmed → paid)
- [ ] Settings page
  - Descuento de bienvenida ON/OFF + %
  - Teléfono WhatsApp empresa
- [ ] n8n webhook stub (Fase 5 real)

**Deliverable**: Admin panel funcional. Dueño puede gestionar órdenes.

---

### **Semana 7 (Bonus): Fase 6 — WhatsApp Bidireccional**
- [ ] n8n workflow real: order created → WhatsApp a empresa
- [ ] WhatsApp Business API integration (si presupuesto)
- [ ] Testing end-to-end

**Deliverable**: Dueño recibe WhatsApp cuando hay orden.

---

### **Semana 8 (Bonus): Fase 7-8 — Pre-lanzamiento + Deploy**
- [ ] QA sistemática con `gstack-qa`
- [ ] Security review: SQL injection, auth, CORS, CSRF
- [ ] Performance: images optimizadas, lazy loading
- [ ] Deploy a Vercel + Supabase production
- [ ] Monitoreo, logging

**Deliverable**: Tienda lista para producción.

---

## 8. Decisiones Críticas

### Checkout Híbrido (Fase 4)
**Por qué dos opciones?**
- MercadoPago: cero fricción, pago inmediato, seguridad
- WhatsApp: flexibilidad (transfer bancaria, efectivo en retiro), familiar para Uruguay

**Implementación**:
- Mismo endpoint `/api/cart/checkout` recibe `paymentMethod` param
- Dos branches: si MP → crear preference, si WhatsApp → abrir chat
- Admin marca confirmación/pago en panel

### Descuento de Bienvenida
**Implementación**:
- Settings DB: `welcome_discount_enabled` (bool) + `welcome_discount_percent` (int)
- En checkout: verificar `IS_FIRST_ORDER(user_id)` + setting enabled
- Auto-generar código (e.g., "WELCOME10") si aplica
- Descontar automáticamente (no necesita código)

### Blog (MDX)
**No CMS** (KISS):
- Artículos en `/content/blog/*.mdx`
- Build-time: Next.js lee .mdx, genera estáticas
- Admin edita en repo (o creamos editor simple después)

### Zero Cost Hasta Cuándo?
- **Vercel**: free tier hasta 12GB RAM, 50GB bandwidth/mes
- **Supabase**: free tier hasta 500MB DB + 3GB bandwidth
- Estimado para MVP: < 5MB datos, < 500MB bandwidth
- Cuando cruzar: reevaluar y posiblemente escalar a plan pagado

---

## 9. Seguridad & Validación

### Server-Side Validation
- POST `/api/products` → admin role check (middleware)
- POST `/api/orders` → user autenticado + items valida
- PATCH `/api/orders/[id]` → solo admin o dueño de orden

### Client-Side Validation
- React Hook Form para forms (ZOD para schemas)
- Validar email, cantidad > 0, total > 0

### SQL Injection Prevention
- Supabase JS client usa **parameterized queries** por defecto
- No concatenar strings en SQL

### Auth Security
- Supabase Auth maneja tokens (no guardar en localstorage)
- PKCE flow para Google OAuth
- Middleware para admin routes (proteger `/admin/*`)

---

## 10. Métricas de Éxito

Por fase:
- **Fase 1**: Supabase + Vercel pipeline 100% operacional
- **Fase 2**: Catálogo con 30+ productos, filtros trabajando
- **Fase 3**: Blog con 3+ artículos, SEO-friendly
- **Fase 4**: Checkout e2e sin errors, ambas opciones de pago
- **Fase 5**: Admin panel sin bugs críticos, dueño puede gestionar todo
- **Fase 6**: WhatsApp messages received, order status updates
- **Fase 7**: Security review ✅, performance optimized
- **Fase 8**: Deploy production ✅, zero errors en Vercel + Supabase logs

---

## 11. Tech Stack Final

| Aspecto | Elección | Por qué |
|---------|----------|---------|
| Framework | Next.js 15 | App router, server components, API routes integrados |
| Language | TypeScript | Type safety, refactoring seguro |
| UI | shadcn/ui + TailwindCSS | Componentes accesibles, estilado rápido |
| State | Zustand (local) | Carrito, context para auth |
| DB | Supabase PostgreSQL | Relacional, free tier, migraciones SQL |
| Auth | Supabase Auth | Google OAuth integrado, secure |
| ORM | Supabase JS client | SQL directo + helpers, KISS |
| Blog | MDX | Static, versionado en Git, SEO |
| Payments | MercadoPago SDK | SDK oficial, webhooks |
| Messaging | WhatsApp Web | Manual (Fase 6: API oficial si presupuesto) |
| Hosting | Vercel | CI/CD built-in, edge functions, free tier |
| CI/CD | GitHub + Vercel | Auto-deploy on push |
| Monitoring | Vercel analytics + Supabase logs | Built-in, no extras |

---

## Próximos Pasos

1. **Hoy (2026-07-04)**: Aprobación del plan
2. **Mañana**: Crear repo, setup Supabase, commit plan al `.claude/plans/`
3. **Semana 1**: Comenzar Fase 0-1 (infra setup)
4. **Delegación**: Cada fase a un Agent (`vercel:ai-architect` con Fable 5)

---

**Documento creado por**: Claude Code + Fable 5 Architect  
**Estado**: ✅ APROBADO (sujeto a cambios menores)
