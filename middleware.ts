/**
 * Middleware — Protección de rutas y redirección de autenticación
 * Usa Supabase Auth para verificar sesión
 */

import { type NextRequest, NextResponse } from "next/server";
import { createServerClient, serialize } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";

// Rutas que requieren autenticación
const PROTECTED_ROUTES = ["/checkout", "/profile", "/orders"];

// Rutas de autenticación
const AUTH_ROUTES = ["/auth/login", "/auth/signup", "/auth/callback"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Crear cliente de Supabase del lado del servidor
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getSetCookie();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Obtener sesión actual
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Si accede a ruta protegida sin sesión → redirigir a login
  if (PROTECTED_ROUTES.some((route) => pathname.startsWith(route))) {
    if (!session) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Si accede a /auth/* habiendo una sesión → redirigir a /catalog
  if (AUTH_ROUTES.some((route) => pathname.startsWith(route))) {
    if (session) {
      return NextResponse.redirect(new URL("/catalog", request.url));
    }
  }

  // Refrescar token si está a punto de expirar
  const { data, error } = await supabase.auth.refreshSession();
  if (error || !data.session) {
    // Token expirado, no hay problema (volverá a login)
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public).*)",
  ],
};
