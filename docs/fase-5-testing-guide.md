# FASE 5: Admin Panel Testing Guide

## Estado Actual
- ✅ Schema SQL (con columna `role` agregada)
- ✅ 17 archivos implementados
- ✅ Middleware protegido
- ✅ RLS policies configuradas
- ⏳ Usuario admin pendiente de crear

---

## Paso 1: Preparar Supabase

### 1.1 Agregar columna `role` a tabla `users`
Ya ejecutado automáticamente. Verifica en Supabase Dashboard → SQL Editor:

```sql
SELECT column_name FROM information_schema.columns 
WHERE table_name='users' AND column_name='role';
```
Debe retornar una fila con `role`.

---

## Paso 2: Crear Usuario Admin

### Opción A: Signup + Update (Recomendado para testing local)

1. **Inicia el dev server:**
   ```bash
   npm run dev
   ```
   Verás el servidor corriendo en `http://localhost:3002`

2. **Crea una cuenta:**
   - Abre `http://localhost:3002/auth/signup`
   - Email: `manutumacedo@gmail.com`
   - Password: tu contraseña
   - Click "Crear cuenta"

3. **Confirma el email:**
   - Supabase enviará un email de confirmación
   - O usa Supabase Dashboard → Auth → Users para verificar sin email

4. **En Supabase Dashboard → SQL Editor, ejecuta:**
   ```sql
   UPDATE public.users SET role = 'admin' 
   WHERE email = 'manutumacedo@gmail.com';
   ```

5. **Verifica la actualización:**
   ```sql
   SELECT email, role FROM public.users 
   WHERE email = 'manutumacedo@gmail.com';
   ```
   Debe retornar `role = 'admin'`

---

## Paso 3: Acceder al Admin Panel

1. **Abre en tu navegador:**
   ```
   http://localhost:3002/admin
   ```

2. **Esperado:**
   - Dashboard carga con estadísticas
   - Sidebar con navegación (Dashboard, Órdenes, Configuración)
   - Cards mostrando: Ingresos, Total Órdenes, Pendientes, Confirmadas

---

## Paso 4: Pruebas Funcionales

### 4.1 Dashboard
- [ ] Abre `/admin` → debe mostrar 4 stats cards
- [ ] Últimas órdenes en tabla abajo
- [ ] Fecha/hora en tiempo real

### 4.2 Listado de Órdenes
- [ ] Abre `/admin/orders` → tabla con órdenes
- [ ] Filtro por estado funciona
- [ ] Filtro por fecha funciona
- [ ] Paginación funciona (20 órdenes/página)
- [ ] Click "Ver" abre modal de detalle

### 4.3 Detalle de Orden
- [ ] Modal muestra datos de orden completos
- [ ] Botón "Cambiar Estado" abre dropdown
- [ ] Seleccionar nuevo estado + agregar razón
- [ ] Click "Guardar" cierra modal

### 4.4 Audit Trail
- [ ] En detalle de orden, ver tabla de cambios de estado
- [ ] Mostrar: quién cambió, cuándo, nuevo estado, razón

### 4.5 Configuración
- [ ] Abre `/admin/settings` → formulario
- [ ] Campos: descuento bienvenida, WhatsApp, banco, n8n URL
- [ ] Edita un valor (ej: cambiar % descuento)
- [ ] Click "Guardar" → debe persistir

### 4.6 Logout
- [ ] Click botón usuario arriba derecha
- [ ] Click "Salir"
- [ ] Redirige a `/auth/login`
- [ ] No puedes acceder a `/admin` sin login

---

## Paso 5: Verificar Webhook (Opcional)

Si tienes n8n configurado:

1. En `/admin/settings`, agrega URL de webhook n8n
2. Cambia estado de una orden en `/admin/orders/[id]`
3. Verifica que n8n reciba el webhook en tiempo real

---

## Troubleshooting

### ❌ "Acceso denegado" al entrar a `/admin`
**Causa:** `role != 'admin'`
```sql
SELECT email, role FROM public.users;
```
Asegúrate que role = 'admin' para tu usuario.

### ❌ "Columna role no existe"
**Ya está solucionado.** Si persiste:
```sql
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'customer';
```

### ❌ Dashboard vacío (sin órdenes)
**Normal.** No hay órdenes en dev. Para probar:
1. Crea una orden desde `/checkout`
2. O inserta manualmente en DB:
```sql
INSERT INTO public.orders (order_code, status, total, subtotal, payment_method) 
VALUES ('ORD-001', 'pending_payment', 100, 100, 'whatsapp');
```

### ❌ Webpack/TypeScript errors
```bash
rm -r -Force .next
npm run dev
```

---

## Archivos Clave

| Ruta | Descripción |
|------|-------------|
| `app/(admin)/` | 5 pages (layout, dashboard, órdenes, detalle, settings) |
| `app/api/admin/` | 4 rutas API (órdenes, estadísticas, settings) |
| `app/api/webhooks/n8n/` | Webhook público |
| `components/Admin*.tsx` | 5 componentes React |
| `lib/admin-utils.ts` | 250+ líneas de funciones helper |
| `middleware.ts` | Protección de rutas `/admin/*` |

---

## Próximos Pasos (Fase 6)

Una vez verificado Fase 5 localmente:
- [ ] Configurar n8n webhook URL en settings
- [ ] Implementar recepción de mensajes WhatsApp bidireccionales
- [ ] Integrar bot de WhatsApp para actualizar órdenes

---

## Checklist Final

- [ ] Schema SQL actualizado (columna `role`)
- [ ] Usuario admin creado con `role = 'admin'`
- [ ] Dev server corriendo en puerto 3002
- [ ] Dashboard accesible en `/admin`
- [ ] Órdenes listadas y filtradas
- [ ] Cambio de estado funciona
- [ ] Settings se guardan
- [ ] Logout redirige a login
- [ ] Todos los 17 archivos presentes

---

**Status:** ✅ LISTA PARA TESTING LOCAL
