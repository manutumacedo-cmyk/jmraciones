# ✅ Credenciales Checklist - JMRaciones

**Guía rápida para gestionar credenciales de forma segura**

---

## Pre-Development Checklist

### 1. Setup Local (.env.local)

- [ ] Copiar `.env.example` → `.env.local`
- [ ] Verificar `.env.local` está en `.gitignore`
- [ ] Llenar SOLO valores necesarios para desarrollo:
  ```env
  NEXT_PUBLIC_SUPABASE_URL=tu_url
  NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
  SUPABASE_SERVICE_ROLE_KEY=tu_service_key
  ```
- [ ] **NO copiar** credenciales de otros desarrolladores
- [ ] Crear tus propios Supabase/Google/MP credentials (TEST mode)

### 2. Verificar Seguridad

```bash
# Verificar .env.local NO está en git
git status | grep ".env.local"  # Debe estar VACÍO

# Verificar .gitignore lo protege
cat .gitignore | grep ".env.local"  # Debe tener .env.local

# Verificar no hay keys pushpeadas antes
git log --all --source -- '*.env*' | grep -i "key\|secret"  # Debe estar VACÍO
```

### 3. Test Local

```bash
npm run dev

# Verificar en consola del navegador:
# - NO hay errores de "Missing Supabase credentials"
# - Conexión a DB funciona
```

---

## Pre-Commit Checklist

### Antes de cada commit:

```bash
# 1. Ver qué cambios van a commitear
git diff --cached

# 2. Revisar línea por línea: ¿Ves algún SECRET?
# - SUPABASE_SERVICE_ROLE_KEY ← 🔴 NO
# - GOOGLE_CLIENT_SECRET ← 🔴 NO
# - MERCADOPAGO_ACCESS_TOKEN ← 🔴 NO
# - .env.local ← 🔴 NO

# 3. Si ves algo sospechoso: ABORTAR
git reset HEAD .  # Deshacer staged changes

# 4. Si no ves nada sospechoso: COMMIT
git commit -m "Descripción"
```

---

## Pre-Push Checklist

### Antes de cada push a GitHub:

```bash
# Ver commits que VAS a pushear
git log origin/main..HEAD

# Revisar cada commit
git show <commit-hash> | grep -i "key\|secret\|env"

# Si ves secrets: ABORTAR push
git reset --soft HEAD~1  # Deshacer último commit (sin borrar cambios)

# Si no ves secrets: PUSH
git push
```

---

## Pre-Deploy Checklist (Vercel)

### Antes de deploy a Vercel:

- [ ] GitHub repo NO contiene .env.local
  ```bash
  git ls-files | grep ".env.local"  # Debe estar VACÍO
  ```

- [ ] Vercel project tiene secretos configurados:
  1. Ir a: Vercel Dashboard → Project Settings → Environment Variables
  2. Verificar existen:
     - [ ] `SUPABASE_SERVICE_ROLE_KEY` (TYPE: Secret)
     - [ ] `GOOGLE_CLIENT_SECRET` (TYPE: Secret)
     - [ ] `MERCADOPAGO_ACCESS_TOKEN` (TYPE: Secret)
  3. NO son visibles en código fuente

- [ ] Build logs NO exponen secrets:
  1. Ir a: Deployment → Build logs
  2. Buscar: "API_KEY\|SECRET\|PASSWORD"
  3. Si ves algo: Reportar a Vercel support

- [ ] Preview URL funciona sin errores de credenciales

---

## En Caso de Exposición

### 🚨 ACCIÓN INMEDIATA (< 5 minutos)

**SI ALGUIEN VIÓ TUS CREDENCIALES:**

```bash
# 1. REGENERAR todas las keys inmediatamente

# Supabase
# → Ir a: Dashboard → Settings → API
#   → Click "Regenerate" al lado de cada key
#   → Copiar nuevas keys

# Google Cloud
# → Ir a: Console → Credentials
#   → Delete credenciales viejas
#   → Create nuevas

# MercadoPago
# → Ir a: Configuración → Credenciales
#   → Reset keys

# 2. Actualizar .env.local localmente
# (El archivo que nadie ve)

# 3. Actualizar Vercel secrets
# → Project Settings → Environment Variables
# → Reemplazar con nuevas keys

# 4. Notificar al equipo (sin publicar keys)
# "Regeneré todas mis credentials, ignorar viejas"
```

---

## Ciclo de Vida de Credenciales

### TEST vs PRODUCTION

```
DESARROLLO LOCAL
├─ Usar: TEST credentials de Supabase/MP/Google
├─ Guardar: .env.local (NUNCA commitear)
└─ Usar: Para testing antes de producción

PRODUCCIÓN (Vercel)
├─ Usar: PRODUCTION credentials
├─ Guardar: Vercel secrets (encriptado)
├─ Nunca: En código fuente
└─ Rotar: Cada 90 días o después exposición
```

### Rotación de Credenciales (cada 90 días)

```bash
# Cada 3 meses:
# 1. Generar nuevas keys en Supabase/Google/MP
# 2. Actualizar .env.local (local testing)
# 3. Actualizar Vercel secrets (production)
# 4. Verificar: Todas las conexiones funcionan
# 5. Documentar cambio en CHANGELOG
```

---

## Permiso de Lectura de Credenciales

### Quién puede ver qué:

| Persona | ANON_KEY | SERVICE_ROLE_KEY | CLIENT_SECRET | ACCESS_TOKEN |
|---------|----------|------------------|-------------------|-------------|
| Frontend | ✅ (en .env) | ❌ | ❌ | ❌ |
| Backend (API) | ✅ | ✅ | ✅ | ✅ |
| Otros devs | ❌ | ❌ | ❌ | ❌ |
| GitHub | ❌ | ❌ | ❌ | ❌ |
| Vercel Logs | ❌ | ❌ | ❌ | ❌ |
| Vercel Build | ✅ (NEXT_PUBLIC_*) | ✅ (durante build) | ✅ (durante build) | ✅ (durante build) |

---

## Herramientas de Seguridad

### GitHub Secret Scanning

GitHub automáticamente detecta si pusheaste un secret:
- Notificación automática
- Puedes configurar custom patterns
- Review en: Settings → Security → Secret scanning

### Pre-commit Hook (opcional)

Crear `.git/hooks/pre-commit` para bloquear commits con secrets:

```bash
#!/bin/bash
# Prevenir commit de secrets

if git diff --cached | grep -E "SECRET|KEY|PASSWORD|TOKEN"; then
  echo "❌ ERROR: Detectado secret en cambios"
  echo "Revisar git diff --cached"
  exit 1
fi
```

---

## Comunicación Segura

### ✅ SEGURO para compartir credenciales:
- 1password / LastPass (encrypted)
- Bitwarden (encrypted)
- Vercel Secrets (encriptado)
- Email encriptado

### ❌ NUNCA compartir credenciales por:
- Slack / Discord (text plain)
- Gmail (inseguro)
- WhatsApp (plain)
- GitHub issues/comments

---

## Links de Referencia

- [Supabase Security](https://supabase.com/docs/guides/self-hosting/security/overview)
- [Next.js Secrets](https://nextjs.org/docs/app/building-your-application/configuring/environment-variables#bundling-environment-variables-for-the-browser)
- [GitHub Secret Scanning](https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)

---

## 📞 Preguntas Frecuentes

### P: ¿Puedo compartir .env.local?
**R:** ❌ NO. Nunca compartir archivos de credenciales.

### P: ¿Qué pasa si commiteo .env.local?
**R:** Immediato: Regenerar todas las keys. Largo plazo: Usar pre-commit hooks.

### P: ¿Es seguro NEXT_PUBLIC_SUPABASE_ANON_KEY?
**R:** Relativamente sí (RLS protege), pero revisa que NO sea el Service Role Key.

### P: ¿Puedo usar mismas credenciales para dev + prod?
**R:** ❌ NO. Crear separadas (Supabase TEST vs PROD).

### P: ¿Qué tan seguido debo rotary credentials?
**R:** Mínimo cada 90 días, O después de cualquier exposición.

---

**⏰ Última revisión**: 2026-07-09  
**Status**: ✅ Implementado en Fase 0-1
