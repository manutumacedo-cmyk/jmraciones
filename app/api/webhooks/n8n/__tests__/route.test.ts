import { describe, it, expect, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { isAuthorizedWebhookRequest } from "@/lib/webhook-auth";

function makeRequest(secretHeader?: string) {
  return new NextRequest("http://localhost/api/webhooks/n8n", {
    method: "POST",
    headers: secretHeader ? { "x-n8n-webhook-secret": secretHeader } : undefined,
  });
}

describe("isAuthorizedWebhookRequest", () => {
  const originalSecret = process.env.N8N_WEBHOOK_SECRET;

  afterEach(() => {
    process.env.N8N_WEBHOOK_SECRET = originalSecret;
  });

  it("rejects the request when N8N_WEBHOOK_SECRET is not configured (fail closed)", () => {
    delete process.env.N8N_WEBHOOK_SECRET;
    expect(isAuthorizedWebhookRequest(makeRequest("anything"))).toBe(false);
  });

  it("rejects a request with no secret header", () => {
    process.env.N8N_WEBHOOK_SECRET = "correct-secret";
    expect(isAuthorizedWebhookRequest(makeRequest())).toBe(false);
  });

  it("rejects a request with the wrong secret", () => {
    process.env.N8N_WEBHOOK_SECRET = "correct-secret";
    expect(isAuthorizedWebhookRequest(makeRequest("wrong-secret"))).toBe(false);
  });

  it("accepts a request with the correct secret", () => {
    process.env.N8N_WEBHOOK_SECRET = "correct-secret";
    expect(isAuthorizedWebhookRequest(makeRequest("correct-secret"))).toBe(true);
  });
});
