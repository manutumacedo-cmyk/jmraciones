/**
 * POST /api/webhooks/n8n — Webhook para recibir eventos de n8n
 *
 * Este endpoint es llamado por n8n cuando ocurren cambios en órdenes
 * (confirmación de pago, cambio de estado, etc.). Requiere el header
 * X-N8N-Webhook-Secret con el valor de N8N_WEBHOOK_SECRET: sin esto,
 * cualquiera que encuentre la URL podría marcar una orden como pagada
 * sin que haya pago real de por medio.
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { z } from "zod";

export function isAuthorizedWebhookRequest(request: NextRequest): boolean {
  const expectedSecret = process.env.N8N_WEBHOOK_SECRET;
  if (!expectedSecret) {
    // Sin secreto configurado no se puede validar nada: rechazar por defecto
    // en vez de aceptar cualquier request (fail closed, no fail open).
    return false;
  }
  const providedSecret = request.headers.get("x-n8n-webhook-secret");
  return providedSecret === expectedSecret;
}

// Validar payload del webhook
const n8nWebhookSchema = z.object({
  event: z.string(),
  order_id: z.number().optional(),
  order_code: z.string().optional(),
  status: z.string().optional(),
  mp_payment_id: z.string().optional(),
  customer_email: z.string().optional(),
  timestamp: z.string().optional(),
});

type N8nWebhookPayload = z.infer<typeof n8nWebhookSchema>;

/**
 * Procesar webhook
 * Eventos esperados:
 * - mercadopago_payment_approved: Pago de MercadoPago aprobado
 * - order_confirmed_whatsapp: Orden confirmada vía WhatsApp
 * - order_shipped: Orden enviada
 */
export async function POST(request: NextRequest) {
  try {
    if (!isAuthorizedWebhookRequest(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Validar contenido
    const body = await request.json();
    const validation = n8nWebhookSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const payload = validation.data;
    const admin = supabaseAdmin();

    // Procesar según el evento
    switch (payload.event) {
      case "mercadopago_payment_approved":
        if (payload.order_id && payload.mp_payment_id) {
          // Actualizar orden a pagada
          const { error: updateError } = await admin
            .from("orders")
            .update({
              status: "paid",
              mp_payment_id: payload.mp_payment_id,
              updated_at: new Date().toISOString(),
            })
            .eq("id", payload.order_id);

          if (updateError) {
            throw new Error(`Failed to update order: ${updateError.message}`);
          }

          // Registrar en historial
          await admin.from("order_status_history").insert({
            order_id: payload.order_id,
            old_status: "pending_payment",
            new_status: "paid",
            reason: "MercadoPago payment approved",
            changed_at: new Date().toISOString(),
          });
        }
        break;

      case "order_confirmed_whatsapp":
        if (payload.order_id) {
          // Marcar como confirmada vía WhatsApp
          const { error: updateError } = await admin
            .from("orders")
            .update({
              status: "confirmed",
              whatsapp_confirmed: true,
              updated_at: new Date().toISOString(),
            })
            .eq("id", payload.order_id);

          if (updateError) {
            throw new Error(`Failed to update order: ${updateError.message}`);
          }

          // Registrar en historial
          await admin.from("order_status_history").insert({
            order_id: payload.order_id,
            old_status: "pending_payment",
            new_status: "confirmed",
            reason: "Order confirmed via WhatsApp",
            changed_at: new Date().toISOString(),
          });
        }
        break;

      case "order_shipped":
        if (payload.order_id) {
          // Marcar como enviada
          const { error: updateError } = await admin
            .from("orders")
            .update({
              status: "shipped",
              updated_at: new Date().toISOString(),
            })
            .eq("id", payload.order_id);

          if (updateError) {
            throw new Error(`Failed to update order: ${updateError.message}`);
          }

          // Registrar en historial
          await admin.from("order_status_history").insert({
            order_id: payload.order_id,
            old_status: "paid",
            new_status: "shipped",
            reason: "Order shipped",
            changed_at: new Date().toISOString(),
          });
        }
        break;

      default:
        console.warn(`Unknown webhook event: ${payload.event}`);
    }

    return NextResponse.json({
      success: true,
      message: `Webhook processed: ${payload.event}`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("POST /api/webhooks/n8n:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

/**
 * Health check del webhook
 */
export async function GET(request: NextRequest) {
  return NextResponse.json({
    success: true,
    message: "n8n webhook is running",
    events: [
      "mercadopago_payment_approved",
      "order_confirmed_whatsapp",
      "order_shipped",
    ],
  });
}
