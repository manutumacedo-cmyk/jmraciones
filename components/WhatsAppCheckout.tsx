/**
 * WhatsAppCheckout — Modal para elegir método de pago en WhatsApp
 * Opciones: Efectivo O Transferencia Bancaria
 * Genera mensaje pre-rellenado y abre WhatsApp
 */

"use client";

import { useState, useEffect } from "react";
import type { CartItem } from "@/lib/types";
import { seedProductVariants, seedProducts } from "@/lib/seed-products";

interface WhatsAppCheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  total: number;
}

interface Settings {
  admin_whatsapp?: string;
  banco?: string;
  numero_cuenta?: string;
  titular?: string;
  ci_titular?: string;
}

export function WhatsAppCheckout({
  isOpen,
  onClose,
  items,
  total,
}: WhatsAppCheckoutProps) {
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "transfer">(
    "cash"
  );
  const [address, setAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState<Settings>({});

  // Cargar settings al abrir
  useEffect(() => {
    if (isOpen) {
      fetch("/api/settings")
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setSettings(data.data);
          }
        })
        .catch(console.error);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleWhatsAppClick = async () => {
    if (!address.trim()) {
      alert("Por favor ingresa tu dirección de entrega");
      return;
    }

    setIsLoading(true);

    // Construir detalles del pedido
    const orderDetails = items
      .map((item) => {
        const variant = seedProductVariants.find((v) => v.id === item.variant_id);
        const product = variant
          ? seedProducts.find((p) => p.id === variant.product_id)
          : null;

        return `📦 ${product?.name || "Producto"} (${variant?.name || "Variante"}) × ${item.quantity} = $${(item.price * item.quantity).toLocaleString()}`;
      })
      .join("\n");

    // Construir mensaje según método de pago
    const messageLines = [
      "Hola 👋 quiero comprar:",
      "",
      orderDetails,
      "",
      `💰 TOTAL: $${total.toLocaleString()}`,
      "",
    ];

    if (paymentMethod === "cash") {
      messageLines.push("💵 Método de pago: EFECTIVO");
    } else {
      messageLines.push("🏦 Método de pago: TRANSFERENCIA BANCARIA");
      if (settings.banco) messageLines.push(`Banco: ${settings.banco}`);
      if (settings.numero_cuenta)
        messageLines.push(`Cuenta: ${settings.numero_cuenta}`);
      if (settings.titular) messageLines.push(`Titular: ${settings.titular}`);
      if (settings.ci_titular) messageLines.push(`CI: ${settings.ci_titular}`);
    }

    messageLines.push("");
    messageLines.push(`📍 Dirección: ${address}`);

    const message = messageLines.join("\n");
    const encodedMessage = encodeURIComponent(message);
    const whatsappNumber = settings.admin_whatsapp || "+598xxxxxxxxx";
    const whatsappLink = `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodedMessage}`;

    // Crear orden en DB con status pending_payment
    try {
      // TODO: POST /api/orders/whatsapp
      console.log("Sería: POST /api/orders/whatsapp", {
        paymentMethod,
        address,
        items,
        total,
      });
    } catch (error) {
      console.error("Error creating order:", error);
    }

    // Abrir WhatsApp
    window.open(whatsappLink, "_blank");
    onClose();
    setIsLoading(false);
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40"
          onClick={onClose}
        />
      )}

      {/* Modal */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center px-4 transition-opacity duration-base ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="bg-white rounded-lg shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-ink-200">
            <h2 className="font-display text-2xl font-bold text-forest-900">
              Pagar por WhatsApp
            </h2>
            <button
              onClick={onClose}
              className="text-2xl text-ink-500 hover:text-ink-900 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Total */}
            <div className="bg-lime-50 p-4 rounded-lg border border-lime-200">
              <p className="text-sm text-ink-500 mb-1">Monto Total</p>
              <p className="font-mono text-3xl font-bold text-lime-600">
                ${total.toLocaleString()}
              </p>
            </div>

            {/* Payment Method Selection */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-forest-900">
                Método de Pago
              </label>

              {/* Option: Efectivo */}
              <button
                onClick={() => setPaymentMethod("cash")}
                className={`w-full p-4 border-2 rounded-lg transition-all text-left ${
                  paymentMethod === "cash"
                    ? "border-lime-500 bg-lime-50"
                    : "border-ink-200 bg-white hover:border-lime-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="text-2xl">💵</div>
                  <div>
                    <p className="font-semibold text-forest-900">Efectivo</p>
                    <p className="text-xs text-ink-500">
                      Paga al recibir el pedido
                    </p>
                  </div>
                </div>
              </button>

              {/* Option: Transferencia */}
              <button
                onClick={() => setPaymentMethod("transfer")}
                className={`w-full p-4 border-2 rounded-lg transition-all text-left ${
                  paymentMethod === "transfer"
                    ? "border-lime-500 bg-lime-50"
                    : "border-ink-200 bg-white hover:border-lime-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="text-2xl">🏦</div>
                  <div>
                    <p className="font-semibold text-forest-900">
                      Transferencia
                    </p>
                    <p className="text-xs text-ink-500">
                      Datos bancarios por WhatsApp
                    </p>
                  </div>
                </div>
              </button>
            </div>

            {/* Address Input */}
            <div>
              <label className="block text-sm font-semibold text-forest-900 mb-2">
                Dirección de Entrega
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Calle, número, apartamento (si aplica), localidad"
                className="input-base w-full h-24 resize-none"
              />
              <p className="text-xs text-ink-500 mt-1">
                Esto se enviará en el mensaje a WhatsApp
              </p>
            </div>

            {/* Info Alert */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900">
                <strong>ℹ️ Próximo paso:</strong> Abriremos WhatsApp con tu
                pedido pre-rellenado. Envía el mensaje y el equipo de
                JMRaciones se pondrá en contacto.
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-ink-200 p-6 flex gap-3">
            <button
              onClick={onClose}
              className="btn-tertiary flex-1"
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              onClick={handleWhatsAppClick}
              disabled={isLoading || !address.trim()}
              className={`btn-primary flex-1 ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {isLoading ? "Preparando..." : "💬 Ir a WhatsApp"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
