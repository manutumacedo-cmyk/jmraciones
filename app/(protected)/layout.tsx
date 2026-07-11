/**
 * Layout para rutas protegidas — valida autenticación del cliente
 */

"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Si se verifica que NO está autenticado, redirigir a login
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  // Mostrar loading mientras se verifica
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <p className="text-ink-900">Cargando...</p>
      </div>
    );
  }

  // Si no está autenticado, no renderizar nada (el useEffect ya redirigió)
  if (!isAuthenticated) {
    return null;
  }

  // Si está autenticado, renderizar contenido
  return children;
}
