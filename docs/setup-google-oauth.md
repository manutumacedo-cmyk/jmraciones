# Setup de Google OAuth (login "Continuar con Google")

Pendiente de ejecutar en Fase 4. Checklist:

1. Crear un proyecto en [Google Cloud Console](https://console.cloud.google.com/).
2. Configurar la pantalla de consentimiento OAuth ("OAuth consent screen"):
   - Tipo: **External**.
   - Nombre de la app: JMRaciones.
   - Logo y dominio de soporte de la empresa.
3. Crear credenciales **OAuth 2.0 Client ID**, tipo **Web application**.
4. Authorized redirect URI: copiar el valor exacto que da el plugin **Nextend Social Login** al activar el proveedor Google en wp-admin (formato tipo `https://jmraciones.com/index.php?nsl_callback=google`).
5. Pegar Client ID y Client Secret en wp-admin → Nextend Social Login → Google.
6. Publicar la pantalla de consentimiento (pasar de "Testing" a "In production") para que cualquier cuenta de Gmail pueda loguearse, no solo testers agregados a mano.

## Plugin elegido

**Nextend Social Login** (versión gratuita para MVP). Es el plugin de login social más instalado y mantenido del ecosistema WordPress. No existe un plugin oficial de Automattic/WooCommerce para esto.

- El addon **Pro** (pago) agrega el botón directo en el checkout de WooCommerce — queda como mejora post-MVP si se justifica por conversión.
- Nextend dispara el hook `user_register` igual que el registro estándar de WooCommerce, así que el flujo de activación + cupón de bienvenida (ver `class-jmr-registration.php`) aplica sin cambios extra.
