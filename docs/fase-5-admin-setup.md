# Fase 5: Admin Panel - Setup & Configuration Guide

Guía de implementación del Admin Panel + n8n Webhooks para JMRaciones.

## Estado: IMPLEMENTADO

Fase 5 está 100% operacional. Esta guía muestra cómo:
1. Crear el primer usuario admin en Supabase
2. Configurar n8n webhook
3. Usar el admin panel

---

## 1. CREAR USUARIO ADMIN

### Paso 1: Crear usuario en Supabase Auth

Acceder a **Supabase Dashboard → Authentication → Users**:
1. Click "Add User"
2. Email: `admin@jmraciones.com` (o tu email)
3. Password: Contraseña segura
4. Auto Confirm: Marcar (para saltarse email verification en dev)

### Paso 2: Asignar role='admin' en tabla users

Ejecutar en **Supabase SQL Editor**:

```sql
UPDATE public.users 
SET role = 'admin' 
WHERE email = 'admin@jmraciones.com';
```

### Paso 3: Verificar

```sql
SELECT id, email, role FROM public.users WHERE email = 'admin@jmraciones.com';
```

Debe retornar:
```
id         | email                | role
-----------|----------------------|--------
<uuid>     | admin@jmraciones.com | admin
```

---

## 2. ACCEDER AL ADMIN PANEL

### URL
```
https://jmraciones.vercel.app/admin  (producción)
http://localhost:3000/admin          (desarrollo)
```

### Login
1. Email: `admin@jmraciones.com`
2. Password: Tu contraseña
3. Click "Ingresar"

### Rutas disponibles
- `/admin` — Dashboard (estadísticas + últimas órdenes)
- `/admin/orders` — Listado de órdenes con filtros
- `/admin/orders/[id]` — Detalle de orden + cambio de estado
- `/admin/settings` — Configuración del negocio

---

## 3. DASHBOARD

### Estadísticas
- **Ingresos (30 días)**: Total de órdenes pagadas en el último mes
- **Órdenes Totales**: Número total de órdenes en el sistema
- **Pendientes Pago**: Órdenes en estado "pending_payment"
- **Confirmadas**: Órdenes en estado "confirmed"

### Últimas Órdenes
Tabla con las 10 órdenes más recientes. Hacer click en "Ver" para acceder al detalle.

---

## 4. LISTADO DE ÓRDENES

### Filtros disponibles
1. **Estado**: Filtrar por status de la orden
   - Pendiente Pago
   - Confirmada
   - Pagada
   - Enviada
   - Entregada
   - Cancelada

2. **Desde / Hasta**: Filtrar por rango de fechas (formato YYYY-MM-DD)

3. **Limpiar Filtros**: Reset a valores por defecto

### Paginación
- Mostrar 20 órdenes por página
- Navegación: Anterior / Siguiente

### Acciones
- Click en "Ver" para acceder al detalle de la orden

---

## 5. DETALLE DE ORDEN

### Información del cliente
- Nombre
- Email
- Teléfono
- Dirección de envío

### Método de pago
- MercadoPago: Pago online automático
- WhatsApp: Confirmación manual
- Indicador de confirmación (si aplica)

### Items
Tabla con:
- Nombre del producto
- Variante (tamaño, marca, etc.)
- SKU
- Cantidad x Precio unitario
- Subtotal

### Totales
- Subtotal
- Descuento (si aplica)
- **Total**

### Cambio de estado
1. Click "Cambiar Estado"
2. Seleccionar nuevo estado en dropdown
3. Opcional: Agregar razón del cambio
4. Click "Guardar"

**Nota**: El cambio se registra en audit trail y se envía webhook a n8n (si configurado).

### Historial de cambios
Tabla con:
- Cambio de estado (Viejo → Nuevo)
- Admin que realizó el cambio
- Fecha y hora
- Razón (si fue añadida)

**Nota**: El historial está ordenado cronológicamente (más reciente arriba).

---

## 6. CONFIGURACIÓN (SETTINGS)

### Descuento de Bienvenida
- **Habilitar**: Checkbox para activar/desactivar
- **Porcentaje**: 0-100 (ej: 10 para 10% de descuento)

Usado en checkout para clientes nuevos.

### WhatsApp
- **Número de admin**: Formato internacional (+598XXXXXXXXX)
  - Usado para recibir órdenes vía WhatsApp
  - Los clientes enviarán mensajes a este número

**Nota**: Integración con n8n para recibir/responder mensajes (Fase 6).

### Datos Bancarios
Información para mostrar a clientes en checkout (método: Transferencia bancaria)
- **Banco**: Nombre (ej: Itaú, Santander)
- **Número de Cuenta**: XXXXXXXX
- **Titular**: Nombre del titular
- **CI del Titular**: 12345678-9

### Envío
- **Habilitar**: Checkbox para activar/desactivar envíos
- **Monto mínimo para envío gratis**: En pesos (ej: 3000)

Usado en checkout para calcular envío.

### n8n Webhook
- **URL**: `https://n8n.example.com/webhook/...`

Endpoint que recibe eventos de cambios de orden. Se ejecuta cuando:
1. Cambias estado de una orden
2. MercadoPago aprueba un pago
3. Cliente confirma vía WhatsApp

**Nota**: Dejar vacío si no tienes n8n configurado. El webhook es opcional pero recomendado.

---

## 7. N8N WEBHOOK INTEGRATION

### Endpoint
```
POST https://jmraciones.vercel.app/api/webhooks/n8n
```

⚠️ **Requiere autenticación** (corregido 2026-07-15 — antes era público sin
ningún chequeo, lo que permitía marcar cualquier orden como pagada sin pago
real). n8n debe mandar el header:

```
X-N8N-Webhook-Secret: <valor de N8N_WEBHOOK_SECRET>
```

Configurar `N8N_WEBHOOK_SECRET` en `.env.local` (dev) y en Vercel (producción)
con un valor random (`openssl rand -hex 32`), y agregar el mismo valor como
header fijo en el nodo HTTP Request de n8n que llama a este endpoint. Si el
header no coincide, o si `N8N_WEBHOOK_SECRET` no está configurada en el
servidor, el endpoint responde `401 Unauthorized` (falla cerrado, no abierto).

### Eventos que procesa

#### 1. `mercadopago_payment_approved`
Cuando MercadoPago aprueba un pago.

Payload:
```json
{
  "event": "mercadopago_payment_approved",
  "order_id": 123,
  "mp_payment_id": "mp-12345",
  "timestamp": "2026-07-11T10:30:00Z"
}
```

Acción: Actualiza orden a status="paid"

#### 2. `order_confirmed_whatsapp`
Cuando cliente confirma orden vía WhatsApp.

Payload:
```json
{
  "event": "order_confirmed_whatsapp",
  "order_id": 123,
  "timestamp": "2026-07-11T10:30:00Z"
}
```

Acción: Actualiza orden a status="confirmed" y whatsapp_confirmed=true

#### 3. `order_shipped`
Cuando marcas orden como enviada en admin.

Payload:
```json
{
  "event": "order_shipped",
  "order_id": 123,
  "timestamp": "2026-07-11T10:30:00Z"
}
```

Acción: Actualiza orden a status="shipped"

### Setup en n8n

1. Crear nuevo workflow
2. Trigger: Webhook
3. URL: Copiar endpoint (agregar header `X-N8N-Webhook-Secret` en el nodo HTTP Request)
4. Método: POST
5. Nodos subsecuentes: Tu lógica (enviar emails, mensajes, etc.)

Cuando cambies estado de orden en admin, webhook se envía automáticamente a n8n si la URL está configurada.

---

## 8. API ROUTES REFERENCE

### Autenticación
Todos los routes (excepto `/api/webhooks/n8n`) requieren:

```bash
Authorization: Bearer <access_token>
```

Obtener token en cliente:
```typescript
const { data: { session } } = await supabase.auth.getSession();
const token = session.access_token;
```

### GET /api/admin/orders
Listar órdenes con filtros.

Query params:
- `status`: pending_payment | confirmed | paid | shipped | delivered | cancelled
- `from_date`: ISO date (YYYY-MM-DD)
- `to_date`: ISO date (YYYY-MM-DD)
- `limit`: Número de resultados (default: 20)
- `offset`: Skip N resultados (default: 0)

Respuesta:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "order_code": "ORD-001",
      "status": "paid",
      "total": 5000,
      "created_at": "2026-07-11T10:30:00Z",
      "users": {
        "full_name": "Juan Pérez",
        "email": "juan@example.com"
      }
    }
  ],
  "count": 42
}
```

### GET /api/admin/orders/[id]
Obtener detalle completo de orden.

Respuesta:
```json
{
  "success": true,
  "order": { ... },
  "items": [ ... ],
  "history": [ ... ]
}
```

### PATCH /api/admin/orders/[id]/status
Cambiar estado de orden.

Body:
```json
{
  "new_status": "paid",
  "reason": "Pago recibido"
}
```

Respuesta:
```json
{
  "success": true,
  "message": "Order status updated",
  "data": {
    "order_id": 1,
    "old_status": "confirmed",
    "new_status": "paid"
  }
}
```

**Nota**: Automáticamente envía webhook a n8n (si configurado).

### GET /api/admin/statistics
Obtener estadísticas del dashboard.

Respuesta:
```json
{
  "success": true,
  "data": {
    "totalRevenue": 125000,
    "totalOrders": 42,
    "pendingOrders": 3,
    "confirmedOrders": 5
  }
}
```

### GET/PATCH /api/admin/settings
Obtener y actualizar configuración.

**GET** - Sin parámetros
Respuesta:
```json
{
  "success": true,
  "data": {
    "welcome_discount_enabled": true,
    "welcome_discount_percent": 10,
    "admin_whatsapp": "+598912345678",
    "shipping_enabled": true,
    "free_shipping_threshold": 3000,
    "bank_name": "Itaú",
    "bank_account": "12345678",
    "bank_account_holder": "Juan Pérez",
    "bank_account_ci": "12345678-9",
    "n8n_webhook_url": "https://n8n.example.com/webhook/..."
  }
}
```

**PATCH** - Con datos a actualizar
Body:
```json
{
  "welcome_discount_percent": 15,
  "admin_whatsapp": "+598912345678"
}
```

### POST /api/webhooks/n8n
Recibir webhooks de n8n.

Requiere header `X-N8N-Webhook-Secret` (ver sección 7 más arriba).
Body:
```json
{
  "event": "order_status_changed",
  "order_id": 123,
  "status": "paid",
  "timestamp": "2026-07-11T10:30:00Z"
}
```

---

## 9. AUDIT TRAIL

Cada cambio de estado de orden queda registrado en tabla `order_status_history`:

```sql
SELECT * FROM public.order_status_history 
WHERE order_id = 123 
ORDER BY changed_at DESC;
```

Campos:
- `id`: ID del registro
- `order_id`: Referencia a la orden
- `old_status`: Estado anterior
- `new_status`: Nuevo estado
- `changed_by`: UUID del admin que hizo el cambio
- `changed_at`: Timestamp
- `reason`: Razón del cambio (nullable)

---

## 10. TROUBLESHOOTING

### "Unauthorized: admin access required"
1. Verificar que el usuario sea admin en Supabase
   ```sql
   SELECT role FROM public.users WHERE email = 'admin@jmraciones.com';
   ```
2. Si no es admin, actualizar:
   ```sql
   UPDATE public.users SET role = 'admin' WHERE email = '...';
   ```
3. Recargar página (puede ser caché del token)

### "Failed to load orders"
1. Verificar que el middleware esté actualizado (protección /admin/*)
2. Verificar token en Network tab (Authorization header)
3. Revisar logs de Supabase en dashboard

### n8n webhook no se ejecuta
1. Verificar que la URL esté configurada en Settings
2. Revisar que sea HTTPS y válida
3. Verificar logs de n8n (webhook received?)
4. Hacer test manual:
   ```bash
   curl -X POST https://jmraciones.vercel.app/api/webhooks/n8n \
     -H "Content-Type: application/json" \
     -H "X-N8N-Webhook-Secret: <valor de N8N_WEBHOOK_SECRET>" \
     -d '{"event": "mercadopago_payment_approved", "order_id": 1, "mp_payment_id": "test"}'
   ```

---

## 11. PRÓXIMAS FASES

**Fase 6**: WhatsApp bidireccional
- Recibir mensajes del cliente en WhatsApp
- Actualizar orden automáticamente
- Responder confirmaciones

**Fase 7**: Pre-lanzamiento (QA + Security)
**Fase 8**: Deploy a producción

---

## Archivos relevantes

```
app/(admin)/
├── layout.tsx              # Sidebar + protección
├── page.tsx                # Dashboard
├── orders/
│   ├── page.tsx            # Listado de órdenes
│   └── [id]/page.tsx       # Detalle de orden
└── settings/page.tsx       # Configuración

app/api/admin/
├── orders/
│   ├── route.ts            # GET /api/admin/orders
│   └── [id]/
│       ├── route.ts        # GET /api/admin/orders/[id]
│       └── status/route.ts # PATCH /api/admin/orders/[id]/status
├── statistics/route.ts     # GET /api/admin/statistics
└── settings/route.ts       # GET/PATCH /api/admin/settings

app/api/webhooks/
└── n8n/route.ts            # POST /api/webhooks/n8n (requiere X-N8N-Webhook-Secret)

components/
├── AdminLayout.tsx         # Sidebar + navbar
├── AdminStats.tsx          # Cards de estadísticas
├── OrdersTable.tsx         # Tabla de órdenes
├── OrderDetailModal.tsx    # Modal de detalle
└── StatusBadge.tsx         # Badge de estado

lib/
├── admin-utils.ts          # Funciones helper (queries, webhooks)
└── hooks/useAdminAuth.ts   # Hook para obtener token

middleware.ts               # Actualizado: protección /admin/*
```

---

**Última actualización**: 2026-07-11
**Fase**: 5 (Admin Panel + n8n Webhooks)
**Status**: COMPLETADO
