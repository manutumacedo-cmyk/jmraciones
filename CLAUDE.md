# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado actual

**PIVOT CONFIRMADO 2026-07-04**: plataforma cambió de **WordPress + WooCommerce + WoodMart** a **Next.js + Supabase** (zero-cost hosting: Vercel free + Supabase free tier). El trabajo anterior (Fase 0 WP, plugin jmraciones-core, tema woodmart-child) se descarta. Arrancamos proyecto from scratch.

**Stack elegido**:
- **Frontend**: Next.js (TypeScript, React, TailwindCSS) en Vercel (gratis mientras no supere free tier).
- **Backend**: API routes de Next.js + Supabase (PostgreSQL gratis hasta 500MB).
- **Auth**: Supabase Auth (Google OAuth + email/password).
- **Hosting**: Vercel (frontend) + Supabase (base de datos). Costo: $0/mes durante MVP.

Decisiones fijas (no volver a preguntar):
- **Stack**: Next.js 15 + React 19 + TypeScript + TailwindCSS + shadcn/ui.
- **DB**: Supabase PostgreSQL (migraciones con `supabase migration` CLI).
- **Auth**: Supabase Auth con Google OAuth integrado + email/password.
- **ORM**: Supabase JS client (sin Prisma/Drizzle por ahora, KISS).
- **Hosting**: Vercel (frontend) + Supabase cloud (backend). Zero cost durante MVP.
- **Blog**: Artículos MDX en `/content/blog` (sin CMS, versionado en Git).
- **Descuento de bienvenida**: settings page en admin, ON/OFF + % configurable.

### 🔄 CHECKOUT HÍBRIDO — DECISIÓN CRÍTICA (Fase 4)

**Cliente tiene DOS opciones de pago simultáneamente:**

1. **💳 MercadoPago (automático)**:
   - Pago online inmediato
   - Orden se crea con status = "paid"
   - Emails automáticos (cliente + admin)
   - Zero fricción para cliente

2. **📱 WhatsApp (manual, coordinado)**:
   - Abre WhatsApp pre-rellenado con código pedido + detalles
   - Orden se crea con status = "pending_payment"
   - Dueño recibe en WhatsApp, confirma/rechaza
   - Admin web: dueño marca "Confirmar" → status = "confirmed"
   - Admin web: dueño marca pago recibido → status = "paid"
   - Métodos: Transferencia bancaria + Efectivo en retiro

**El cliente elige según prefiera.** Máxima flexibilidad sin complejidad de POS.

## Archivos clave

- `JMRACIONES A - Precios y Descuentos.pdf` — lista de precios real del negocio (insumo para Fase 2, conversión a SQL schema).
- `modelo-datos-producto.md` — **reutilizar lógica**: taxonomía de categorías, atributos (`marca`, `especie`, `etapa-de-vida`, `peso`, `talla`), variaciones. Adaptado a Supabase schema (en lugar de WooCommerce).
- `.env.local` — variables de entorno (Supabase URL, Anon Key, etc.). Ver template en la sección de setup.
- `app/` — estructura Next.js (app router): `page.tsx`, `layout.tsx`, API routes en `api/`, componentes en `components/`.
- `lib/supabase.ts` — cliente de Supabase JS (inicialización, funciones helpers).
- `lib/schema.sql` — migraciones SQL de Supabase (tables: users, products, variants, categories, orders, order_items, discounts, carts).
- `docs/setup-entorno-local.md` — Next.js local dev + Supabase local (con Docker).
- `docs/setup-google-oauth.md`, `docs/setup-mercadopago.md` — guías de integraciones externas.
- `docs/setup-n8n-workflow.md` — **histórico**: describe el flujo pre-pivot (WordPress); n8n quedó descartado para WhatsApp, ver roadmap Fase 5/6.
- `investigacion-github-ecommerce.md` — **histórico**: análisis de WordPress que ya no aplica.

## Roadmap de 8 Fases (aprox. 8 semanas)

1. **Fase 0-1** (1-2 sem): Setup infra + taxonomía
   - Crear repo Next.js, levantar Supabase
   - Cargar categorías, marcas, atributos
   - Importar productos desde CSV

2. **Fase 2** (1-2 sem): Catálogo Frontend
   - Página listado con filtros (marca, especie, etapa)
   - Página detalle de producto
   - Carrito (Zustand)

3. **Fase 3** (1 sem): Blog
   - Convertir artículos `.md` → `.mdx`
   - Página listado + detalle
   - **Oculto de la nav desde 2026-07-21**: `app/blog/page.tsx` sigue existiendo
     (placeholder "en construcción") pero los links desde el home y el footer
     se sacaron hasta que haya contenido real. Volver a linkearlo cuando esta
     fase se implemente.

4. **Fase 4** (2 sem): Auth + **Checkout Híbrido** ← CRÍTICO
   - Supabase Auth (Google OAuth)
   - **Checkout con DOS opciones: MercadoPago + WhatsApp**
   - Validaciones

5. **Fase 5** (1.5 sem): Admin + WhatsApp empresa
   - Admin panel (ver órdenes, confirmar, marcar pagadas) ✅
   - Settings (teléfono WhatsApp, descuentos, envío) ✅
   - ~~n8n webhook: order created → WhatsApp a empresa~~ **DESCARTADO (2026-07-15)**:
     un link `wa.me/<numero>?text=<mensaje>` pre-rellenado (ya implementado en
     `app/api/orders/whatsapp/route.ts`) alcanza — no vale la complejidad de
     mantener una integración n8n para esto. El endpoint
     `app/api/webhooks/n8n/route.ts` queda en el repo (ya no público, requiere
     `N8N_WEBHOOK_SECRET`) pero no se sigue construyendo sobre él.

6. ~~**Fase 6** (1.5 sem): WhatsApp bidireccional~~ **DESCARTADA (2026-07-15)**
   - No se va a automatizar recibir/parsear mensajes de WhatsApp del cliente
     ni actualizar la orden automáticamente vía n8n. El flujo real es manual:
     dueño confirma/marca pagada la orden a mano desde `/admin/orders`.

7. **Fase 7** (1 sem): Pre-lanzamiento
   - QA sistemática (skill: `gstack-qa`)
   - Security review
   - Optimizaciones

8. **Fase 8** (continuo): Lanzamiento + Mantenimiento
   - Deploy a producción
   - Monitoreo
   - Mantenimiento

## Seguridad (prioridad del dueño: básica pero segura antes que linda)

- Desde el navegador la base es de **solo lectura** (`lib/migrations/011_security_hardening.sql`). Toda escritura va por una API route con `supabaseAdmin()` y validación. Única excepción: `user_addresses`.
- Los pedidos se validan y se les pone precio en `lib/order-items.ts`, nunca con el precio que manda el navegador.
- En rutas públicas usar `PUBLIC_VARIANT_COLUMNS`, nunca `product_variants(*)`: expone `cost_price`.
- Mercado Pago (débito o crédito) se ofrece como forma de pago, pero **se cobra a mano por WhatsApp** (el dueño manda el link de pago). El pago automático en la web **no está conectado**: no mostrar un botón "Pagar" hasta que lo esté.
- Precio 0 = "Consultar precio": no se puede agregar al carrito y el servidor lo rechaza (`hasPrice` en `lib/pricing.ts`).
- La transferencia directa solo se ofrece si hay `bank_account` cargado en /admin/settings (`transfer_enabled`).
- El envío no tiene costo calculado: siempre se muestra "A coordinar", nunca "Gratis".
- **Se compra sin cuenta** (decisión del dueño, 2026-12-23): el carrito arma el mensaje y va directo a WhatsApp. No crea un pedido en el admin. `/checkout` y `/signup` redirigen al catálogo (`next.config.ts`); el ingreso del dueño está en el pie, "Administración".
- **Redes** (`/admin/redes`, `lib/social`, migración 015): la web publica sola en Instagram y Facebook con la API oficial de Meta. El reloj es `pg_cron` en Supabase (cada 5 min) y llama a `/api/social/run`. Para agendar: insertar en `social_posts` con `status = 'scheduled'` y las fotos en JPG con link público. Una pieza en `check` nunca se reintenta sola: puede haber salido. Las claves van solo en Vercel (`META_APP_ID`, `META_APP_SECRET`), nunca en el repo ni en el chat.
- El stock se controla al pedir pero **no se descuenta solo**: se ajusta a mano en el admin.
- Verificar con `npx tsc --noEmit`, `npm test` y `npm run build`.

## Diseño

La web usa el mismo estilo que el Instagram @jmraciones_uy: verde `forest-900` (#143614), crema `cream-50` (#F0ECE8), amarillo `marigold-500` solo para avisos chicos, letra Montserrat (en `app/fonts`) y títulos en peso 800. Sin degradés decorativos, sin emojis y sin textos o datos inventados. Logo y bolsas recortadas en `public/brand`.

## Convenciones

- La documentación de este repo está en español; mantener ese idioma al editar estos archivos.
- Si se agrega código de aplicación, actualizar esta sección con comandos de build/lint/test y arquitectura real.

## Usar las skills instaladas

Este proyecto tiene skills disponibles vía Skill tool — usarlas en vez de reinventar el trabajo a mano cuando apliquen. **Antes de responder cualquier pedido en este repo, revisar primero si alguna skill de la lista de abajo aplica, e invocarla.**

- **vercel:nextjs** — recomendaciones de Next.js 15, app router, server/client components, performance.
- **vercel:ai-architect** — para diseñar features complejas (integraciones, patrones de datos, flujos, checkout híbrido).
- **vercel:deploy** — para hacer deploy a Vercel una vez que haya código.
- **run** — para levantar el dev server (`npm run dev`) y probar la app localmente.
- **webapp-testing** — QA automatizado con Playwright (end-to-end testing).
- **code-review** / **security-review** — antes de mergear cambios de código (especialmente auth, SQL, validaciones).
- **frontend-design** — dirección visual (catálogo, cards, filtros, checkout híbrido).
- **gstack-qa** — QA sistemático e2e una vez que esté el MVP.
- **gstack-browse** — browser headless rápido para probar.
- **xlsx** — conversión de `JMRACIONES A - Precios y Descuentos.pdf` a SQL dump.
- **doc-coauthoring** — redacción de documentación.
- **init** — regenerar CLAUDE.md si es necesario.

No asumir skills que no estén en la lista de skills disponibles de la sesión — confirmar antes de invocar una.
