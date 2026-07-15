# Setup Google OAuth - Fase 4

Guía para configurar Google OAuth en JMRaciones para autenticación via Google Sign-In.

**Status**: 📋 Planeado para Fase 4  
**Dependencia**: Fase 0-1 + Fase 2 completados

---

## Overview

Google OAuth permite que usuarios inicien sesión con su cuenta Google. En JMRaciones:
- Los usuarios pueden usar "Sign in with Google" en `/login`
- Se crea automáticamente un profile en tabla `users`
- Supabase maneja tokens y sesiones de forma segura

---

## Paso 1: Crear Google Cloud Project

### 1.1 Ir a Google Cloud Console

1. Abre [console.cloud.google.com](https://console.cloud.google.com)
2. Sign in con tu cuenta Google
3. Click en selector de proyecto (arriba a la izquierda)
4. Click "New Project"
5. Nombre: `jmraciones-oauth` → Create

### 1.2 Habilitar Google Sign-In API

1. En el buscador superior, escribe "Google+ API"
2. Click en "Google+ API"
3. Click "Enable"
4. Espera a que se habilite (~30s)

---

## Paso 2: Crear OAuth Credentials

### 2.1 Ir a Credentials

1. En Google Cloud Console, lado izquierdo: Credentials
2. Click "Create Credentials" → "OAuth client ID"
3. Te pide: "First, create an OAuth consent screen"
   - Click "Create Consent Screen"

### 2.2 Configurar Consent Screen

**External** (default):
- App name: `JMRaciones`
- User support email: `manutumacedo@gmail.com`
- Developer contact: `manutumacedo@gmail.com`
- Click "Save and Continue"

**Scopes**:
- Click "Add or Remove Scopes"
- Busca: `email`, `profile`
- Selecciona ambos
- Click "Update" → "Save and Continue"

**Test users** (opcional):
- Agrégate a ti mismo
- Click "Save and Continue"

**Review**:
- Click "Back to Dashboard"

### 2.3 Crear OAuth Credentials

1. Click "Create Credentials" → "OAuth client ID"
2. Tipo: **Web application**
3. Name: `jmraciones-web`
4. Authorized redirect URIs:
   ```
   http://localhost:3000/auth/callback
   http://localhost:3000/api/auth/callback
   https://jmraciones.vercel.app/auth/callback
   https://jmraciones.vercel.app/api/auth/callback
   https://your-project.supabase.co/auth/v1/callback
   ```
5. Click "Create"

### 2.4 Guardar Credenciales

Se mostrará un popup con:
- **Client ID**: `xxxxx.apps.googleusercontent.com`
- **Client Secret**: `xxxxx`

**⚠️ IMPORTANTE**: Copiar y guardar en lugar seguro.

---

## Paso 3: Setup en Supabase

### 3.1 Configurar Provider en Supabase

1. Abre [Supabase Dashboard](https://app.supabase.com)
2. Tu proyecto → Authentication → Providers
3. Busca "Google"
4. Habilita con toggle
5. Pega:
   - **Client ID**: (de Google Cloud)
   - **Client Secret**: (de Google Cloud)
6. Click "Save"

---

## Paso 4: Setup en .env.local

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxx
```

---

## Paso 5: Verificar Setup (Fase 4)

Una vez que el código de autenticación esté implementado:

1. Ir a [http://localhost:3000/login](http://localhost:3000/login)
2. Click "Sign in with Google"
3. Autorizar acceso a profile + email
4. Debería redirigir a `/catalog` como usuario autenticado

---

## Troubleshooting

| Error | Solución |
|-------|----------|
| "Redirect URI mismatch" | Agregar URI exacta a Google Cloud Console |
| "Invalid Client ID" | Revisar ID en `.env.local` |
| "Provider not configured in Supabase" | Habilitar Google en Supabase dashboard |
| "Para continuar a `<project-ref>.supabase.co`" en el selector de cuenta de Google | Ver nota abajo — es esperado, no es un error |

### Nota: "Elige una cuenta para continuar a `<project-ref>.supabase.co`"

Al hacer login con Google, la pantalla de **selección de cuenta** de Google
muestra el dominio real del `redirect_uri` registrado
(`https://<project-ref>.supabase.co/auth/v1/callback`), no el "App name"
configurado en el paso 2.2. Esto pasa porque Supabase actúa como intermediario
del flujo OAuth — Google necesita mostrar el dominio real al que va a
redirigir por seguridad, independientemente de la marca configurada.

- El "App name" (`JMRaciones`) sí aparece en la pantalla siguiente, donde se
  pide autorizar el acceso a email/profile.
- Para que el selector de cuenta muestre un dominio propio en vez de
  `*.supabase.co`, hace falta un **dominio de auth personalizado**
  (Authentication → Custom Domains en el dashboard de Supabase), disponible
  solo en el plan **Pro**. Mientras el proyecto esté en el free tier, este
  paso intermedio con el dominio de Supabase es esperado.

---

**Próxima fase**: Fase 4 - Checkout Híbrido (integrar Google OAuth con checkout)
