/**
 * Layout para rutas protegidas — valida autenticación del cliente
 */

"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    // Solo redirigir si NO está loading Y NO hay usuario Y no estamos ya redirigiendo
    if (!isLoading && !user && !isRedirecting) {
      setIsRedirecting(true);
      router.push("/login");
    }
  }, [user, isLoading, isRedirecting, router]);

  // Mostrar loading mientras se verifica autenticación
  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-cream-50">
        <p className="text-ink-900">Cargando...</p>
      </div>
    );
  }

  // Si no hay usuario y estamos redirigiendo, mostrar loading
  if (!user && isRedirecting) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-cream-50">
        <p className="text-ink-900">Redirigiendo...</p>
      </div>
    );
  }

  // Si hay usuario, renderizar contenido
  if (user) {
    return children;
  }

  // Fallback (no debería llegar aquí)
  return null;
}
