/**
 * Autorización del webhook de n8n — separado de app/api/webhooks/n8n/route.ts
 * porque Next.js no permite que un archivo route.ts exporte nada además de
 * los métodos HTTP (GET/POST/etc.) y las opciones de ruta soportadas; hacerlo
 * rompe el build con "is not a valid Route export field".
 */

import type { NextRequest } from "next/server";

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
