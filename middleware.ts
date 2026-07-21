/**
 * Middleware — Protección de rutas y redirección de autenticación
 * Usa Supabase Auth para verificar sesión
 */

import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";

// Rutas que requieren autenticación de cliente (validadas en layout, no aquí)
const PROTECTED_ROUTES: string[] = [];

// Rutas que requieren admin
const ADMIN_ROUTES = ["/admin"];

// Rutas de autenticación
const AUTH_ROUTES = ["/login", "/signup", "/callback"];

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
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Obtener usuario actual — getUser() valida el JWT contra el servidor de
  // Supabase Auth (a diferencia de getSession(), que solo decodifica la
  // cookie sin verificar la firma, y no debe usarse para decisiones de
  // autorización).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Si accede a ruta protegida sin sesión → redirigir a login
  if (PROTECTED_ROUTES.some((route) => pathname.startsWith(route))) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Si accede a ruta admin sin sesión → redirigir a login
  if (ADMIN_ROUTES.some((route) => pathname.startsWith(route))) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Verificar que sea admin (role debe ser 'admin' en tabla users)
    const { data: userData } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if (userData?.role !== "admin") {
      // No es admin → redirigir a catalog
      return NextResponse.redirect(new URL("/catalog", request.url));
    }
  }

  // Si accede a /auth/* habiendo una sesión → redirigir a /catalog
  if (AUTH_ROUTES.some((route) => pathname.startsWith(route))) {
    if (user) {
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
