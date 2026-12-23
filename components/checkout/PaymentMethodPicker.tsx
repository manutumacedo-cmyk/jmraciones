/**
 * PaymentMethodPicker — elegir WhatsApp o Transferencia Bancaria en el checkout.
 */

import { MessageCircle, Landmark } from "lucide-react";

export type PaymentMethod = "whatsapp" | "transfer";

interface PaymentMethodPickerProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

export function PaymentMethodPicker({ value, onChange }: PaymentMethodPickerProps) {
  return (
    <div className="space-y-3">
      <label
        className={`block p-4 border rounded-lg cursor-pointer transition-all ${
          value === "whatsapp" ? "border-forest-900 bg-cream-100" : "border-gray-200 hover:border-gray-300"
        }`}
      >
        <div className="flex gap-3">
          <input
            type="radio"
            name="payment"
            value="whatsapp"
            checked={value === "whatsapp"}
            onChange={(e) => onChange(e.target.value as PaymentMethod)}
            className="mt-1"
          />
          <div className="flex-1">
            <h3 className="flex items-center gap-2 font-semibold text-gray-900">
              <MessageCircle size={18} /> WhatsApp
            </h3>
            <p className="text-sm text-gray-600">
              Efectivo o Transferencia bancaria. Coordina directamente por WhatsApp.
            </p>
          </div>
        </div>
      </label>

      <label
        className={`block p-4 border rounded-lg cursor-pointer transition-all ${
          value === "transfer" ? "border-forest-900 bg-cream-100" : "border-gray-200 hover:border-gray-300"
        }`}
      >
        <div className="flex gap-3">
          <input
            type="radio"
            name="payment"
            value="transfer"
            checked={value === "transfer"}
            onChange={(e) => onChange(e.target.value as PaymentMethod)}
            className="mt-1"
          />
          <div className="flex-1">
            <h3 className="flex items-center gap-2 font-semibold text-gray-900">
              <Landmark size={18} /> Transferencia Bancaria
            </h3>
            <p className="text-sm text-gray-600">Al confirmar te mostramos los datos para transferir.</p>
          </div>
        </div>
      </label>
    </div>
  );
}
