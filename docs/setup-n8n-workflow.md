> ⚠️ **DESACTUALIZADO**: este documento describe el flujo de la era WordPress
> (activación de cuenta vía `wp-json`), previo al pivot a Next.js + Supabase.
> Para el webhook de n8n actual (eventos de orden: pago aprobado, confirmación
> por WhatsApp, envío), ver `docs/fase-5-admin-setup.md`, sección 7. Se deja
> este archivo como referencia histórica del diseño original.

# Setup del workflow de n8n (activación de cuenta) — HISTÓRICO

Pendiente de ejecutar en Fase 4. Ni la cuenta de Gmail de empresa ni una instancia de n8n dedicada existen todavía para JMRaciones.

## Decisión pendiente: instancia de n8n

Hay una instancia n8n cloud de otro proyecto (`mmacedo138.app.n8n.cloud`) que tuvo problemas de autenticación con su MCP server. Opciones:
- **Reusar esa instancia cloud** con un workflow nuevo y credenciales limpias (más simple, sin hosting nuevo que gestionar).
- **Crear una instancia aparte** para JMRaciones, si se quiere aislar (un fallo en el otro proyecto no debe tumbar el email de activación de una tienda real). Recomendado solo si el volumen o la criticidad lo justifican — para el volumen inicial de una tienda chica, empezar con la instancia compartida es razonable.

## Cuenta de Gmail de empresa

Crear una cuenta de Google Workspace dedicada (ej. `hola@jmraciones.com`) antes de configurar el nodo Gmail en n8n. Sin esto, no hay remitente para los emails de activación.

## Diseño del workflow

1. **Webhook node**: recibe el POST que dispara WordPress en `user_register` (ver `class-jmr-registration.php`). Valida el header `X-JMR-Webhook-Secret` contra un valor compartido — rechazar si no coincide.
2. **Gmail node**: usa la cuenta de empresa (OAuth) para armar y enviar el email de activación, usando `activation_url` del payload.
3. El click del cliente en `activation_url` pega **directo** contra el REST endpoint de WordPress (`/wp-json/jmr/v1/activate`) — n8n no necesita un segundo paso de vuelta.
4. **Error handling**: branch de error que notifique (Slack/email interno) si el envío de Gmail falla, para no perder registros silenciosamente.

## Payload esperado (JSON)

```json
{
  "event": "user_registered",
  "user_id": 123,
  "email": "cliente@mail.com",
  "first_name": "Juana",
  "activation_token": "...",
  "activation_url": "https://jmraciones.com/wp-json/jmr/v1/activate?token=...&uid=123",
  "site": "jmraciones.com",
  "welcome_discount_enabled": true,
  "welcome_discount_percent": 10
}
```

## Seguridad

- Secreto compartido en el header del webhook (WordPress → n8n), validado del lado de n8n.
- Si en el futuro n8n necesita llamar de vuelta a WordPress (server-to-server), usar **WordPress Application Passwords** (nativo desde WP 5.6) con un usuario de servicio de rol limitado — no reusar credenciales de administrador.
