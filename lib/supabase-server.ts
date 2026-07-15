/**
 * Cliente de Supabase para Route Handlers que necesitan la sesión del usuario
 * (no la de admin). El cliente exportado en lib/supabase.ts como `supabase`
 * es un singleton creado con createClient() de @supabase/supabase-js: no lee
 * las cookies de la request, así que `supabase.auth.getSession()` siempre
 * devuelve null en el servidor sin importar quién esté logueado, y cualquier
 * query hecha con ese cliente corre sin auth.uid() — las policies de RLS que
 * dependen de auth.uid() (user_addresses, orders, etc.) la rechazan.
 *
 * Este cliente usa createServerClient() de @supabase/ssr leyendo las cookies
 * de la request (mismo patrón que middleware.ts), así auth.getSession() y
 * las queries posteriores en el MISMO cliente sí quedan autenticadas como el
 * usuario real.
 */

import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import type { Database } from "./database.types";

export function getRequestSupabase(request: NextRequest) {
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll() {
          // No-op: el refresh de sesión ya lo maneja middleware.ts en cada
          // request. Estas rutas solo necesitan leer la sesión existente.
        },
      },
    }
  );
}
