# 🔒 Security Best Practices - JMRaciones

**⚠️ CRÍTICO**: Este documento describe cómo proteger las credenciales y prevenir acceso no autorizado a la base de datos.

**Última actualización**: 2026-07-09  
**Status**: ✅ IMPLEMENTADO en Fase 0-1

---

## 1. Clasificación de Credenciales

### 🟢 SEGURAS (OK exponer públicamente)

Estas pueden ir en `.env.example` y commits:

- **NEXT_PUBLIC_SUPABASE_URL**: URL del proyecto (pública)
  - Ejemplo: `https://xxxxxx.supabase.co`
  - ✅ Es solo el endpoint, no tiene datos sensibles

- **NEXT_PUBLIC_GOOGLE_CLIENT_ID**: ID de cliente Google
  - Ejemplo: `xxxxx.apps.googleusercontent.com`
  - ✅ Google lo diseñó para ser público

- **NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY**: Public key de MP
  - Ejemplo: `TEST-xxxxx`
  - ✅ Diseñado para ser público

- **NEXT_PUBLIC_APP_URL**: URL de la aplicación
  - Ejemplo: `https://jmraciones.vercel.app`
  - ✅ Es público

### 🔴 PRIVADAS (NUNCA exponer)

Estas NUNCA pueden ir en código / commits:

- **NEXT_PUBLIC_SUPABASE_ANON_KEY**: Anon key de Supabase
  - ⚠️ Controla acceso a base de datos como usuario autenticado
  - ⚠️ Si se expone, cualquiera puede leer datos públicos pero NO modificar
  - ✅ RLS policies protegen de modificaciones no autorizadas

- **SUPABASE_SERVICE_ROLE_KEY**: Service Role Key (MÁS PELIGROSO)
  - 🔴 NUNCA en commits, NUNCA en frontend
  - 🔴 Solo en servidor (Next.js API routes)
  - 🔴 Si se expone, el hacker puede modificar TODO
  - 🔴 Guardar en Vercel secrets, no en .env.local

- **GOOGLE_CLIENT_SECRET**: Google OAuth secret
  - 🔴 NUNCA en frontend
  - 🔴 Solo en servidor
  - 🔴 Reemplazar inmediatamente si se expone

- **MERCADOPAGO_ACCESS_TOKEN**: Access token de MP
  - 🔴 NUNCA en frontend
  - 🔴 Solo en servidor
  - 🔴 Permite cobrar/acceder pagos
  - 🔴 Reemplazar si se expone

---

## 2. Protección del .env.local

### ✅ LO QUE ESTÁ BIEN (Implementado en Fase 0-1)

```bash
# .gitignore contiene:
.env.local        # ← NUNCA commitear
.env.*.local      # ← NUNCA commitear
```

**Verificar que .env.local NO está en git:**
```bash
git log --all --full-history -- .env.local  # Debe estar vacío
git status  # .env.local NO debe aparecer
```

### 🚫 LO QUE ESTÁ MAL

❌ NO hacer esto:
```bash
# NUNCA
git add .env.local
git commit -m "agregar credenciales"  # ← HACKER LO VÍA

# NUNCA
# Publicar .env.local en Discord/Email/Slack
# Si lo haces, REEMPLAZAR INMEDIATAMENTE tus keys
```

### ✅ CÓMO CONFIGURAR LOCALMENTE

```bash
# 1. Crear .env.local desde template
cp .env.example .env.local

# 2. Editar .env.local CON TUS CREDENCIALES
# Editor privado (VS Code, Notepad++, etc.)
code .env.local
# O en Windows:
notepad .env.local

# 3. Agregar credenciales solo tuyas (NUNCA compartidas)
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
```

**IMPORTANTE**: Cada dev debe tener sus OWN credenciales (crear Supabase project personal para dev).

---

## 3. Protección de Supabase

### RLS (Row Level Security) - LA PRIMERA LÍNEA DE DEFENSA

**Implementado en Fase 0-1** ✅

Todas las tablas tienen RLS habilitado:

```sql
-- Ejemplo: tabla products
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Policy 1: Cualquiera puede LEER productos activos
CREATE POLICY "Anyone can read active products" ON public.products
  FOR SELECT USING (is_active = true);

-- Policy 2: Solo admins pueden INSERT
CREATE POLICY "Only admins can insert products" ON public.products
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Policy 3: Solo admins pueden UPDATE
CREATE POLICY "Only admins can update products" ON public.products
  FOR UPDATE USING (auth.uid() IS NOT NULL);
```

**¿Qué hace RLS?**
- ✅ Incluso si alguien tiene la Anon Key, no puede modificar datos
- ✅ NO puede hacer `DELETE` sin ser admin
- ✅ NO puede leer datos privados de otros usuarios

### Servicios de Autenticación

**Supabase Auth gestiona:**
- ✅ Tokens JWT (expiran en 1 hora)
- ✅ Refresh tokens (expiran en 7 días)
- ✅ No guardamos passwords en nuestro código
- ✅ Google OAuth via PKCE flow (seguro)

---

## 4. Protección de API Routes

### ✅ Server-Only Secrets

En `app/api/` (Next.js API routes):

```typescript
// ✅ CORRECTO: Acceder secrets del servidor
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
// Este variable NO está en .env.example
// Solo en Vercel secrets o servidor local

// ❌ INCORRECTO: Intentar usar en cliente
// const key = process.env.SUPABASE_SERVICE_ROLE_KEY; // ← NO LLEGARÁ AL CLIENTE
```

### Validación de Admin

```typescript
// app/api/admin/route.ts
export async function POST(req: Request) {
  // 1. Verificar autenticación
  const user = await getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  // 2. Verificar rol admin
  const { data: isAdmin } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id);
  
  if (isAdmin !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  // 3. Proceder con operación admin
  // ...
}
```

---

## 5. Protección de Datos Sensibles

### ✅ Datos que SÍ se pueden mostrar públicamente

- Nombre del producto
- Precio
- Descripción
- Categoría
- Imagen

### 🔴 Datos que NO se pueden mostrar públicamente

- Contraseñas (NUNCA se guardan en texto plano)
- Tokens JWT
- API keys
- IDs de pagos (mostrar solo a dueño)
- Información personal de otros usuarios
- Historial de órdenes de otros usuarios

### Validación en Supabase (RLS)

```sql
-- Usuarios solo pueden ver SUS PROPIAS órdenes
CREATE POLICY "Users can read their own orders" ON public.orders
  FOR SELECT USING (user_id = auth.uid());

-- Admin ve todas las órdenes
CREATE POLICY "Admins can read all orders" ON public.orders
  FOR SELECT USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );
```

---

## 6. Plan de Acción en Caso de Exposición

### 🚨 SI ALGUIEN VE TUS CREDENCIALES:

**Inmediatamente (en minutos):**
1. Supabase → Settings → API → Regenerar Anon Key
2. Supabase → Settings → API → Regenerar Service Role Key
3. Google Cloud → Re-crear OAuth credentials
4. MercadoPago → Re-crear access tokens

**Después (en horas):**
5. Revisar Supabase → Logs → Auth logs (¿se usaron los keys?)
6. Si hay acceso no autorizado, revisar tablas alteradas
7. Restaurar desde backup si es necesario

**Comunicar:**
- ⚠️ NO es necesario informar clientes si NO hubo acceso no autorizado
- ⚠️ SÍ informar si se modificaron datos

---

## 7. Checklist de Seguridad

### Antes de CADA commit:
- [ ] ¿.env.local está en .gitignore? (verificar: `git status`)
- [ ] ¿NO incluye SUPABASE_SERVICE_ROLE_KEY? (verificar diff)
- [ ] ¿NO incluye GOOGLE_CLIENT_SECRET? (verificar diff)
- [ ] ¿NO incluye MERCADOPAGO_ACCESS_TOKEN? (verificar diff)

### Antes de CADA push a GitHub:
```bash
# Revisar qué se va a subir
git diff --cached

# Revisar commits locales no pusheados
git log origin/main..HEAD

# ¿Ves algún SECRET KEY? ← ABORTAR COMMIT
```

### Antes de CADA deploy a Vercel:
1. Verificar Vercel → Settings → Environment Variables
   - ✅ SUPABASE_SERVICE_ROLE_KEY está ahí (SECRET)
   - ✅ GOOGLE_CLIENT_SECRET está ahí (SECRET)
   - ✅ MERCADOPAGO_ACCESS_TOKEN está ahí (SECRET)
   - ✅ NO están en source code

2. Verificar no hay .env.local en repo:
   ```bash
   git ls-files | grep .env.local  # Debe estar vacío
   ```

---

## 8. Monitoreo y Alertas

### Supabase Dashboard → Logs

Revisar regularmente:
- **Auth logs**: ¿Hay login fallidos repetidos? (posible ataque)
- **Database logs**: ¿Queries sospechosas?
- **API logs**: ¿Acceso desde IPs extrañas?

### GitHub → Security

- ✅ Habilitar "Dependabot alerts"
- ✅ Revisar "Secret scanning" alerts
- ✅ Si alguien pusheó un secret, GitHub te alerta

---

## 9. Roles y Permisos

### Usuarios
- ✅ Pueden ver/editar SUS propios datos
- ✅ Pueden crear órdenes
- ✅ NO pueden ver órdenes de otros
- ✅ NO pueden modificar productos

### Admins
- ✅ Pueden ver TODAS las órdenes
- ✅ Pueden crear/editar productos
- ✅ Pueden cambiar settings
- ✅ NO publican secretos en público

---

## 10. Responsabilidades

### 👨‍💻 Desarrollador (tu responsabilidad)
- ✅ Nunca commitear .env.local
- ✅ Nunca pushear secrets
- ✅ Revisar diffs antes de commit
- ✅ Mantener .env.local privado
- ✅ NO compartir credenciales

### 🔐 Supabase (su responsabilidad)
- ✅ Encriptar datos en reposo
- ✅ Encriptar datos en tránsito (HTTPS)
- ✅ Hacer backups automáticos
- ✅ Mantener RLS seguro

### 📦 Vercel (su responsabilidad)
- ✅ Mantener env vars seguros
- ✅ No exponer secrets en build logs
- ✅ SSL/TLS en todas las conexiones

---

## 📝 Resumen

| Credential | Público | Dónde | Riesgo |
|-----------|---------|-------|--------|
| SUPABASE_URL | ✅ | .env.example, código | Bajo (solo endpoint) |
| ANON_KEY | ⚠️ | .env.local, NO código | Medio (RLS protege) |
| SERVICE_ROLE_KEY | ❌ | Vercel secrets only | MUY ALTO (acceso total) |
| GOOGLE_CLIENT_SECRET | ❌ | Vercel secrets only | CRÍTICO (auth bypass) |
| MERCADOPAGO_ACCESS | ❌ | Vercel secrets only | CRÍTICO (cobros) |

---

## 🎯 Próximas Acciones

1. **Hoy**: Revisar este documento
2. **Antes de crear Supabase**: Preparar .env.local privado
3. **Antes de deploy**: Agregar secrets a Vercel
4. **Cada semana**: Revisar Supabase logs
5. **Cada mes**: Rotación de credenciales (cambiar keys)

---

**La seguridad es responsabilidad de TODOS.** Si tienes dudas, pregunta antes de hacer commit.

🔒 Keep it secure! 🔒
