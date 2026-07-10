/**
 * useAuth hook — Acceso al contexto de autenticación
 * Lanza error si se usa fuera de AuthProvider
 */

"use client";

import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe ser usado dentro de AuthProvider");
  }

  return context;
}
