# Setup MercadoPago - Fase 4

Guía para integrar MercadoPago en JMRaciones para pagos online.

**Status**: 📋 Planeado para Fase 4  
**Dependencia**: Fase 0-1 + Checkout básico completado

---

## Overview

MercadoPago es el procesador de pagos online en Uruguay. En JMRaciones:
- Usuarios pueden pagar con tarjeta/cuenta MP
- Checkout genera "preference" que redirige a MP
- Webhook IPN confirma pago y actualiza orden

---

## Paso 1: Crear Cuenta MercadoPago

### 1.1 Registrarse

1. Ve a [mercadopago.com](https://mercadopago.com)
2. Click "Crear cuenta"
3. Completa:
   - Correo (puedes usar: manutumacedo@gmail.com)
   - Contraseña
   - País: Uruguay
4. Verifica email
5. Completa KYC (datos personales)

### 1.2 Acceder a Dashboard

1. Login en [www.mercadopago.com.uy](https://www.mercadopago.com.uy)
2. Ir a: Configuración → Credenciales → Integraciones

---

## Paso 2: Obtener Credenciales

En Credenciales de integración, verás dos modos:

### TEST (Desarrollo)
- **Public Key (Test)**: `TEST-xxxxx`
- **Access Token (Test)**: `TEST-xxxxx`

### PRODUCTION (Cuando lancemos)
- **Public Key (Prod)**: `APP_USR-xxxxx`
- **Access Token (Prod)**: `APP_USR-xxxxx`

**Para ahora, copiar credenciales TEST**:

```env
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=TEST-xxxxx
MERCADOPAGO_ACCESS_TOKEN=TEST-xxxxx
```

---

## Paso 3: Setup en .env.local

```env
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=TEST-your-public-key
MERCADOPAGO_ACCESS_TOKEN=TEST-your-access-token
```

---

## Paso 4: Webhook Setup (Fase 4)

Una vez que el checkout esté implementado:

### 4.1 En MercadoPago Dashboard

1. Configuración → Notificaciones
2. IPN (Instant Payment Notification):
   - URL de notificación: `https://jmraciones.vercel.app/api/webhooks/mercadopago`
3. Save

### 4.2 Verificar Webhook

MercadoPago enviará POST a tu webhook con actualizaciones de pago:
- `payment.approved` → status = "paid"
- `payment.rejected` → status = "cancelled"
- etc.

---

## Paso 5: Testing (Fase 4)

Con credenciales TEST, puedes pagar con tarjetas de prueba:

**Tarjeta de Crédito Válida**:
- Número: `5031433215406351`
- Vencimiento: `11/25`
- CVV: `123`

**Tarjeta Rechazada** (para testear error):
- Número: `4111111111111111`
- Resultado: Rechazada

---

## Troubleshooting

| Error | Solución |
|-------|----------|
| "Invalid credential" | Verificar Public Key + Access Token en .env.local |
| "No preference found" | Webhook URL incorrecta en MercadoPago |
| "Test card declined" | Probar con otra tarjeta de test |

---

**Próxima fase**: Fase 4 - Integrar checkout con MercadoPago SDK
