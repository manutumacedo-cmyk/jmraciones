# Runbook de mantenimiento: qué toca el dueño vs qué requiere developer

## El dueño puede hacer solo desde wp-admin (sin developer)

- Banners e imágenes promocionales (Customizer de WoodMart / Elementor).
- Categorías y productos nuevos (crear, editar precio/stock/imágenes).
- Artículos del blog de cuidado de mascotas.
- Prender/apagar el descuento de bienvenida y cambiar el porcentaje (settings del plugin `jmraciones-core`, bajo WooCommerce → Ajustes).
- Cupones manuales adicionales (WooCommerce nativo).
- Ver pedidos, gestionar stock.

## Requiere developer

- Cualquier cambio en el plugin `jmraciones-core` (lógica del webhook, generación de cupones, REST endpoint de activación).
- Cambios en el workflow de n8n (si falla el envío de emails o cambia el proveedor).
- Reestructurar la taxonomía de categorías/atributos ya cargada (cambiar la jerarquía rompe URLs — necesita mapeo de redirects).
- Actualizaciones mayores de WooCommerce/WoodMart que puedan romper compatibilidad con `jmraciones-core` (requiere QA con `gstack-qa` antes de aplicar en producción).
- Configuración inicial de MercadoPago/n8n/Google OAuth (una vez configurado, no hace falta volver a tocarlo salvo rotación de credenciales).

## Riesgos a vigilar (ver plan completo para detalle)

1. Plugins de terceros en flujos críticos (Nextend, Mercado Pago, WhatsApp) — correr `gstack-qa` tras cada actualización.
2. WoodMart es tema comercial con licencia paga — gestión de licencia y actualizaciones manual.
3. Confirmar que el hosting elegido da **SSH real**, no solo un runner limitado de WP-CLI.
4. Si n8n tiene downtime, el registro sigue funcionando pero la activación/cupón no se dispara — hay que considerar un cron de reintento o botón manual "reenviar activación" en wp-admin.
5. Nextend free cubre login/registro estándar; el botón embebido en el checkout de WooCommerce requiere el addon Pro (pago).
