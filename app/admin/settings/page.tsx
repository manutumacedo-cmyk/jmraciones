/**
 * /admin/settings — Configuración del admin (descuentos, WhatsApp, banco, n8n)
 */

"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import type { SettingsUpdateInput } from "@/lib/admin-utils";

export default function AdminSettingsPage() {
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (tokenLoading || !token) return;

    async function loadSettings() {
      try {
        const response = await fetch("/api/admin/settings", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error("Failed to load settings");
        }

        const data = await response.json();
        setSettings(data.data || {});
      } catch (error) {
        setMessage({
          type: "error",
          text:
            error instanceof Error ? error.message : "Failed to load settings",
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadSettings();
  }, [token, tokenLoading]);

  const handleSave = async () => {
    if (!token) {
      setMessage({ type: "error", text: "Not authenticated" });
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        throw new Error("Failed to save settings");
      }

      setMessage({
        type: "success",
        text: "Configuración actualizada correctamente",
      });

      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error instanceof Error ? error.message : "Failed to save settings",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updateSetting = (key: string, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  if (tokenLoading || isLoading) {
    return <div className="text-center text-gray-600 py-8">Cargando configuración...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Configuración</h1>

      {/* Mensajes */}
      {message && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="space-y-6">
        {/* Marca y Landing */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Marca y Landing
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                URL del Logo
              </label>
              <input
                type="text"
                value={settings.site_logo_url || ""}
                onChange={(e) => updateSetting("site_logo_url", e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Color Principal
              </label>
              <input
                type="text"
                value={settings.site_primary_color || ""}
                onChange={(e) =>
                  updateSetting("site_primary_color", e.target.value)
                }
                placeholder="#A8D93B"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre del Vendedor
              </label>
              <input
                type="text"
                value={settings.seller_name || ""}
                onChange={(e) => updateSetting("seller_name", e.target.value)}
                placeholder="Ej: JM Raciones"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descripción del Vendedor
              </label>
              <textarea
                value={settings.seller_description || ""}
                onChange={(e) =>
                  updateSetting("seller_description", e.target.value)
                }
                rows={3}
                placeholder="Texto que se muestra en la landing"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Vitrina de la Home */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Vitrina de la Home
          </h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cantidad de productos destacados a mostrar
            </label>
            <input
              type="number"
              value={settings.home_featured_limit || ""}
              onChange={(e) =>
                updateSetting("home_featured_limit", Number(e.target.value))
              }
              min="1"
              max="50"
              placeholder="8"
              className="w-full md:w-1/3 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-600 mt-2">
              Elegí qué productos destacar desde /admin/products (botón &quot;Destacar en home&quot;)
            </p>
          </div>
        </div>

        {/* Descuentos de Bienvenida */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Descuento de Bienvenida
          </h2>

          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="welcome_discount_enabled"
                checked={settings.welcome_discount_enabled === true}
                onChange={(e) =>
                  updateSetting("welcome_discount_enabled", e.target.checked)
                }
                className="h-4 w-4 text-blue-600 border-gray-300 rounded"
              />
              <label
                htmlFor="welcome_discount_enabled"
                className="ml-3 text-sm font-medium text-gray-700"
              >
                Habilitar descuento de bienvenida
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Porcentaje de Descuento (%)
              </label>
              <input
                type="number"
                value={settings.welcome_discount_percent || ""}
                onChange={(e) =>
                  updateSetting("welcome_discount_percent", Number(e.target.value))
                }
                min="0"
                max="100"
                className="w-full md:w-1/3 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* WhatsApp */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">WhatsApp</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Número de WhatsApp del Admin
            </label>
            <input
              type="text"
              value={settings.admin_whatsapp || ""}
              onChange={(e) =>
                updateSetting("admin_whatsapp", e.target.value)
              }
              placeholder="+598xxxxxxxxx"
              className="w-full md:w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-600 mt-2">
              Formato: +[código país][número]
            </p>
          </div>
        </div>

        {/* Datos Bancarios */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Datos Bancarios</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Banco
              </label>
              <input
                type="text"
                value={settings.bank_name || ""}
                onChange={(e) => updateSetting("bank_name", e.target.value)}
                placeholder="Ej: Itaú"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Número de Cuenta
              </label>
              <input
                type="text"
                value={settings.bank_account || ""}
                onChange={(e) => updateSetting("bank_account", e.target.value)}
                placeholder="Ej: 12345678"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Titular de Cuenta
              </label>
              <input
                type="text"
                value={settings.bank_account_holder || ""}
                onChange={(e) =>
                  updateSetting("bank_account_holder", e.target.value)
                }
                placeholder="Nombre completo"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CI del Titular
              </label>
              <input
                type="text"
                value={settings.bank_account_ci || ""}
                onChange={(e) => updateSetting("bank_account_ci", e.target.value)}
                placeholder="Ej: 12345678-9"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Envío */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Envío</h2>

          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="shipping_enabled"
                checked={settings.shipping_enabled === true}
                onChange={(e) =>
                  updateSetting("shipping_enabled", e.target.checked)
                }
                className="h-4 w-4 text-blue-600 border-gray-300 rounded"
              />
              <label
                htmlFor="shipping_enabled"
                className="ml-3 text-sm font-medium text-gray-700"
              >
                Habilitar envío
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monto mínimo para Envío Gratis
              </label>
              <input
                type="number"
                value={settings.free_shipping_threshold || ""}
                onChange={(e) =>
                  updateSetting("free_shipping_threshold", Number(e.target.value))
                }
                min="0"
                className="w-full md:w-1/3 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* n8n Webhook */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">n8n Webhook</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL del Webhook
            </label>
            <input
              type="text"
              value={settings.n8n_webhook_url || ""}
              onChange={(e) =>
                updateSetting("n8n_webhook_url", e.target.value)
              }
              placeholder="https://n8n.example.com/webhook/..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-600 mt-2">
              Se ejecutará cuando cambies el estado de una orden
            </p>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isSaving ? "Guardando..." : "Guardar Configuración"}
          </button>
        </div>
      </div>
    </div>
  );
}
