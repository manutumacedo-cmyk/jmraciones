/**
 * /checkout — Página de checkout con opciones de pago
 * Requiere autenticación (protegida por middleware)
 */

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { seedProductVariants, seedProducts } from "@/lib/seed-products";

interface Address {
  id: number;
  label: string;
  address: string;
  city: string;
  postal_code: string;
  phone?: string;
  is_default: boolean;
}

export default function CheckoutPage() {
  const { user, isLoading } = useAuth();
  const { items, getTotal } = useCart();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null
  );
  const [paymentMethod, setPaymentMethod] = useState<"whatsapp" | "transfer">(
    "whatsapp"
  );
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar direcciones del usuario
  useEffect(() => {
    if (user) {
      loadAddresses();
    }
  }, [user]);

  const loadAddresses = async () => {
    setIsLoadingAddresses(true);
    try {
      const res = await fetch("/api/user/addresses");
      if (!res.ok) throw new Error("Error cargando direcciones");
      const data = await res.json();
      setAddresses(data.data || []);

      // Seleccionar la dirección predeterminada
      const defaultAddr = data.data?.find((a: Address) => a.is_default);
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr.id);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error cargando direcciones"
      );
    } finally {
      setIsLoadingAddresses(false);
    }
  };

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
            href="/auth/login?redirect=/checkout"
            className="text-lime-500 hover:underline font-semibold"
          >
            Inicia sesión
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">Tu carrito está vacío</p>
          <Link
            href="/catalog"
            className="text-lime-500 hover:underline font-semibold"
          >
            Volver al Catálogo
          </Link>
        </div>
      </div>
    );
  }

  const total = getTotal();
  const cartItems = items.map((item) => {
    const variant = seedProductVariants.find((v) => v.id === item.variant_id);
    const product = variant
      ? seedProducts.find((p) => p.id === variant.product_id)
      : null;
    return { ...item, variant, product };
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
        paymentMethod === "whatsapp"
          ? "/api/orders/whatsapp"
          : "/api/orders/transfer";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          address_id: selectedAddressId,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error creando orden");
      }

      const data = await res.json();

      // Redirigir según método de pago
      if (paymentMethod === "whatsapp" && data.data?.whatsapp_link) {
        window.location.href = data.data.whatsapp_link;
      } else {
        // Mostrar datos bancarios o confirmación
        alert(`Orden creada: ${data.data?.order_code}\n\nMira tu email para más detalles.`);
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
        {/* Header */}
        <div className="mb-8">
          <Link href="/catalog" className="text-lime-500 hover:underline text-sm font-semibold mb-4 inline-block">
            ← Volver al Catálogo
          </Link>
          <h1 className="text-4xl font-bold text-gray-900">Finalizar Compra</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Form */}
          <div className="lg:col-span-2 space-y-8">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                {error}
              </div>
            )}

            {/* Dirección de Envío */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Dirección de Envío
              </h2>

              {isLoadingAddresses ? (
                <p className="text-gray-600">Cargando direcciones...</p>
              ) : addresses.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-4">
                    No tienes direcciones guardadas
                  </p>
                  <Link
                    href="/profile/addresses/new"
                    className="text-lime-500 hover:underline font-semibold"
                  >
                    Agregar dirección
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`block p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedAddressId === addr.id
                          ? "border-lime-500 bg-lime-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex gap-3">
                        <input
                          type="radio"
                          name="address"
                          value={addr.id}
                          checked={selectedAddressId === addr.id}
                          onChange={(e) =>
                            setSelectedAddressId(Number(e.target.value))
                          }
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {addr.label}
                            {addr.is_default && (
                              <span className="ml-2 inline-block bg-lime-100 text-lime-800 text-xs font-bold px-2 py-0.5 rounded">
                                Predeterminada
                              </span>
                            )}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {addr.address}
                          </p>
                          <p className="text-sm text-gray-600">
                            {addr.city} {addr.postal_code}
                          </p>
                          {addr.phone && (
                            <p className="text-sm text-gray-600">{addr.phone}</p>
                          )}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Método de Pago */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Método de Pago
              </h2>

              <div className="space-y-3">
                {/* WhatsApp */}
                <label className={`block p-4 border rounded-lg cursor-pointer transition-all ${
                  paymentMethod === "whatsapp"
                    ? "border-lime-500 bg-lime-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}>
                  <div className="flex gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="whatsapp"
                      checked={paymentMethod === "whatsapp"}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as "whatsapp" | "transfer")
                      }
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        💬 WhatsApp
                      </h3>
                      <p className="text-sm text-gray-600">
                        Efectivo o Transferencia bancaria. Coordina directamente por WhatsApp.
                      </p>
                    </div>
                  </div>
                </label>

                {/* Transferencia */}
                <label className={`block p-4 border rounded-lg cursor-pointer transition-all ${
                  paymentMethod === "transfer"
                    ? "border-lime-500 bg-lime-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}>
                  <div className="flex gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="transfer"
                      checked={paymentMethod === "transfer"}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as "whatsapp" | "transfer")
                      }
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        🏦 Transferencia Bancaria
                      </h3>
                      <p className="text-sm text-gray-600">
                        Recibirás los datos bancarios por email.
                      </p>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right: Resumen */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Resumen de Orden
              </h2>

              {/* Items */}
              <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                {cartItems.map((item) => (
                  <div key={item.variant_id} className="flex justify-between text-sm">
                    <div>
                      <p className="font-medium text-gray-900">
                        {item.product?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.quantity}x ${item.price.toLocaleString()}
                      </p>
                    </div>
                    <p className="font-semibold text-gray-900">
                      ${(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal:</span>
                  <span>${total.toLocaleString()}</span>
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                  <span>Envío:</span>
                  <span>Gratis*</span>
                </div>

                <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span className="text-lime-500">${total.toLocaleString()}</span>
                </div>

                <p className="text-xs text-gray-500">
                  *El envío se coordina después de la compra
                </p>
              </div>

              {/* Submit */}
              <button
                onClick={handleSubmitOrder}
                disabled={isSubmitting || !selectedAddressId}
                className="w-full bg-lime-500 text-gray-900 font-semibold py-3 rounded-lg hover:bg-lime-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Procesando..." : "Confirmar Orden"}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                Al continuar aceptas nuestros términos y política de privacidad
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
