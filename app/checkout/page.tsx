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
import { useProductLookup } from "@/hooks/useProductLookup";
import { AddressSection } from "@/components/checkout/AddressSection";
import { PaymentMethodPicker, type PaymentMethod } from "@/components/checkout/PaymentMethodPicker";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { TransferResultCard, type TransferResult } from "@/components/checkout/TransferResultCard";

export default function CheckoutPage() {
  const { user, isLoading } = useAuth();
  const { items, getTotal, clear } = useCart();
  const { getVariant } = useProductLookup();

  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("whatsapp");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transferResult, setTransferResult] = useState<TransferResult | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">Necesitas autenticarte para continuar</p>
          <Link
            href="/login?redirect=/checkout"
            className="text-forest-900 hover:underline font-semibold"
          >
            Inicia sesión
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">Tu carrito está vacío</p>
          <Link href="/catalog" className="text-forest-900 hover:underline font-semibold">
            Volver al Catálogo
          </Link>
        </div>
      </div>
    );
  }

  const total = getTotal();
  const cartItems = items.map((item) => {
    const found = getVariant(item.variant_id);
    return { ...item, variant: found?.variant, product: found?.product };
  });

  const handleSubmitOrder = async () => {
    if (!selectedAddressId) {
      setError("Por favor selecciona una dirección");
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
        throw new Error(data.error || "Error creando orden");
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
      setError(err instanceof Error ? err.message : "Error creando orden");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <Link
            href="/catalog"
            className="flex items-center gap-1 text-forest-900 hover:underline text-sm font-semibold mb-4 w-fit"
          >
            <ArrowLeft size={16} /> Volver al Catálogo
          </Link>
          <h1 className="text-4xl font-bold text-gray-900">Finalizar Compra</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                {error}
              </div>
            )}

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Dirección de Envío</h2>
              <AddressSection
                selectedAddressId={selectedAddressId}
                onSelect={setSelectedAddressId}
              />
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Método de Pago</h2>
              <PaymentMethodPicker value={paymentMethod} onChange={setPaymentMethod} />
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
