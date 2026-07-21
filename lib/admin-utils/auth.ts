/**
 * Autenticación/autorización de admin, compartida por todos los endpoints
 * de /api/admin/*
 */

import { supabaseAdmin } from "../supabase";

/**
 * Obtener usuario actual y verificar que sea admin
 */
export async function getAdminUser(userId: string) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data || data.role !== "admin") {
    throw new Error("Unauthorized: admin access required");
  }

  return data;
}

/**
 * Valida el header Authorization de una request de admin y devuelve el
 * usuario ya verificado como admin. Centraliza el boilerplate repetido en
 * cada API route de /api/admin/*.
 */
export async function requireAdmin(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    throw new Error("Unauthorized: missing token");
  }

  const token = authHeader.replace("Bearer ", "");
  const admin = supabaseAdmin();

  // getUser(token) valida el JWT de sesión; getUserById espera un UUID,
  // no un access_token, y siempre fallaba con "Expected parameter to be UUID".
  const {
    data: { user },
    error: authError,
  } = await admin.auth.getUser(token);

  if (authError || !user) {
    throw new Error("Unauthorized: invalid token");
  }

  return getAdminUser(user.id);
}
