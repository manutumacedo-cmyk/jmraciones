# Setup de MercadoPago (Fase 5)

Plugin oficial: **Mercado Pago payments for WooCommerce** (mantenido por Mercado Pago mismo).

- WordPress.org: https://wordpress.org/plugins/woocommerce-mercadopago/
- Repo: https://github.com/mercadopago/cart-woocommerce

## Pasos

1. Instalar y activar el plugin en wp-admin → Plugins.
2. Configurar credenciales de **modo test** (sandbox) primero — nunca probar con credenciales de producción.
3. Validar el flujo completo con `gstack-qa` en sandbox: agregar al carrito → checkout → pago test → confirmación de orden → stock descontado, antes de pasar a credenciales de producción.
4. Recién después de validar en sandbox, reemplazar por credenciales de producción reales.
