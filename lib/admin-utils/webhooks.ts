/**
 * Webhook saliente a n8n (con retries) — dispara eventos de admin hacia
 * automatizaciones externas.
 */

import { getSettings } from "./settings";

export async function sendN8nWebhook(
  event: string,
  data: Record<string, any>,
  maxRetries = 3
) {
  // Obtener URL del webhook desde settings
  const settings = await getSettings();
  const webhookUrl = settings.n8n_webhook_url as string;

  if (!webhookUrl) {
    console.warn("n8n webhook URL not configured");
    return { success: false, error: "Webhook URL not configured" };
  }

  const payload = {
    event,
    timestamp: new Date().toISOString(),
    ...data,
  };

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return { success: true };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Backoff exponencial
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt - 1) * 1000; // 1s, 2s, 4s
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  console.error(`Failed to send webhook after ${maxRetries} retries:`, lastError);
  return { success: false, error: lastError?.message || "Unknown error" };
}
