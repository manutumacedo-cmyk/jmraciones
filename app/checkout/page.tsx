/**
 * /checkout — Página de checkout con opciones de pago
 * Requiere autenticación (protegida por middleware)
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useProductLookup } from "@/hooks/useProductLookup";
import { AddressSection } from "@/components/checkout/AddressSection";
import { PaymentMethodPicker, type PaymentMethod } from "@/components/checkout/PaymentMethodPicker";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { TransferResultCard, type TransferResult } from "@/components/checkout/TransferResultCard";

export default function CheckoutPage() {
  const { user, isLoading } = useAuth();
  const { items, clear } = useCart();
  const { settings } = useSiteSettings();
  const { getVariant, getPrice } = useProductLookup();

  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("whatsapp");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transferResult, setTransferResult] = useState<TransferResult | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <p className="mb-6 px-4 text-lg">Para comprar desde la web necesitás ingresar. También podés pedir por WhatsApp desde el carrito, sin cuenta.</p>
          <Link
            href="/login?redirect=/checkout"
            className="btn-primary inline-block"
          >
            Ingresar o crear cuenta
          </Link>
        </div>
      </div>
    );
  }

  if (transferResult) {
    return <TransferResultCard result={transferResult} />;
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">Tu carrito está vacío</p>
          <Link href="/catalog" className="text-forest-900 hover:underline font-semibold">
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const cartItems = items.map((item) => {
    const found = getVariant(item.variant_id);
    return {
      ...item,
      price: getPrice(item.variant_id, item.price),
      variant: found?.variant,
      product: found?.product,
    };
  });
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmitOrder = async () => {
    if (!selectedAddressId) {
      setError("Elegí una dirección");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const endpoint =
        paymentMethod === "whatsapp" ? "/api/orders/whatsapp" : "/api/orders/transfer";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, address_id: selectedAddressId }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "No pudimos crear el pedido. Probá de nuevo.");
      }

      const data = await res.json();

      if (paymentMethod === "whatsapp" && data.data?.whatsapp_link) {
        clear();
        window.location.href = data.data.whatsapp_link;
      } else {
        clear();
        setTransferResult(data.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos crear el pedido. Probá de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-[70vh] bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <Link
            href="/catalog"
            className="flex items-center gap-1 text-forest-900 hover:underline text-sm font-semibold mb-4 w-fit"
          >
            <ArrowLeft size={16} /> Volver al catálogo
          </Link>
          <h1 className="text-4xl font-bold text-gray-900">Terminar la compra</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                {error}
              </div>
            )}

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Dirección de envío</h2>
              <AddressSection
                selectedAddressId={selectedAddressId}
                onSelect={setSelectedAddressId}
              />
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Forma de pago</h2>
              <PaymentMethodPicker value={paymentMethod} onChange={setPaymentMethod} transferEnabled={settings.transfer_enabled === true} />
            </div>
          </div>

          <div className="lg:col-span-1">
            <OrderSummary
              items={cartItems}
              total={total}
              isSubmitting={isSubmitting}
              canSubmit={!!selectedAddressId}
              onSubmit={handleSubmitOrder}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
