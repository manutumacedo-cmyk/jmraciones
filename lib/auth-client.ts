/**
 * Auth Client — Configuración de Supabase Auth con soporte para Google OAuth
 * Usado en client components para gestionar sesión
 */

import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing Supabase credentials. Check .env.local for NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY"
  );
}

/**
 * Cliente de Supabase para operaciones públicas
 * Incluye persistencia de sesión y auto-refresh
 */
export const createAuthClient = () => {
  return createClient<Database>(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: "jmraciones-auth",
      storage: typeof window !== "undefined" ? window.localStorage : undefined,
    },
  });
};

// Singleton para uso en client components
export const supabaseAuth = createAuthClient();
