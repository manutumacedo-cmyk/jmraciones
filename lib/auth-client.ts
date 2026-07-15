/**
 * Auth Client — Configuración de Supabase Auth con soporte para Google OAuth
 * Usado en client components para gestionar sesión
 */

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing Supabase credentials. Check .env.local for NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY"
  );
}

/**
 * Cliente de Supabase para operaciones públicas.
 * Usa createBrowserClient (@supabase/ssr) en vez de createClient: guarda la sesión
 * en cookies (no solo localStorage) para que el middleware server-side pueda leerla
 * y no vuelva a pedir login en cada navegación.
 */
export const createAuthClient = () => {
  return createBrowserClient<Database>(supabaseUrl, supabaseKey);
};

// Singleton para uso en client components
let supabaseAuthInstance: ReturnType<typeof createAuthClient> | null = null;

export const getSupabaseAuth = () => {
  if (!supabaseAuthInstance) {
    supabaseAuthInstance = createAuthClient();
  }
  return supabaseAuthInstance;
};

// Para compatibilidad con código existente
export const supabaseAuth = getSupabaseAuth();
