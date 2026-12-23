/**
 * AddToCartNotification — Toast que aparece al agregar producto al carrito
 * Slide-in desde derecha + fade-out después de 3s
 */

"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

interface AddToCartNotificationProps {
  productName: string;
  quantity: number;
  isVisible: boolean;
  onClose: () => void;
}

export function AddToCartNotification({
  productName,
  quantity,
  isVisible,
  onClose,
}: AddToCartNotificationProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(onClose, 300);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible && !show) return null;

  return (
    <div
      className={`fixed bottom-6 right-6 bg-forest-900 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 z-30 transition-all duration-fast ${
        show ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      }`}
      style={{
        animation: show
          ? "slide-in 0.3s ease-out"
          : "fade-out 0.3s ease-in forwards",
      }}
    >
      <CheckCircle2 size={24} className="text-cream-50" />
      <div>
        <p className="font-semibold text-sm">
          {quantity}x {productName}
        </p>
        <p className="text-xs text-cream-50">Agregado al carrito</p>
      </div>
    </div>
  );
}
