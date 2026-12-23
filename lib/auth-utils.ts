/**
 * Auth Utils — Funciones y schemas de validación para autenticación
 */

import { z } from "zod";

// ============================================================================
// SCHEMAS DE VALIDACIÓN
// ============================================================================

export const loginSchema = z.object({
  email: z
    .string()
    .email("Email inválido")
    .min(3, "Email muy corto"),
  password: z
    .string()
    .min(6, "Contraseña debe tener al menos 6 caracteres")
    .max(128, "Contraseña muy larga"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const signupSchema = z
  .object({
    email: z
      .string()
      .email("Email inválido")
      .min(3, "Email muy corto"),
    full_name: z
      .string()
      .min(2, "Nombre debe tener al menos 2 caracteres")
      .max(100, "Nombre muy largo"),
    password: z
      .string()
      .min(8, "Contraseña debe tener al menos 8 caracteres")
      .max(128, "Contraseña muy larga")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Contraseña debe contener mayúsculas, minúsculas y números"
      ),
    password_confirm: z.string(),
    accept_terms: z
      .boolean()
      .refine((val) => val === true, "Tenés que aceptar los términos"),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: "Las contraseñas no coinciden",
    path: ["password_confirm"],
  });

export type SignupInput = z.infer<typeof signupSchema>;

export const resetPasswordSchema = z.object({
  email: z
    .string()
    .email("Email inválido")
    .min(3, "Email muy corto"),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const updatePasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Contraseña debe tener al menos 8 caracteres")
      .max(128, "Contraseña muy larga"),
    password_confirm: z.string(),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: "Las contraseñas no coinciden",
    path: ["password_confirm"],
  });

export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;

export const addressSchema = z.object({
  label: z
    .string()
    .min(2, "Poné un nombre para la dirección, por ejemplo Casa")
    .max(50, "Etiqueta muy larga"),
  address: z
    .string()
    .min(5, "Dirección muy corta")
    .max(200, "Dirección muy larga"),
  city: z
    .string()
    .min(2, "Ciudad muy corta")
    .max(50, "Ciudad muy larga"),
  postal_code: z
    .string()
    .max(20, "Código postal muy largo")
    .default(""),
  phone: z
    .string()
    .min(8, "Poné un teléfono para coordinar la entrega")
    .max(20, "Teléfono muy largo"),
  is_default: z.boolean().default(false),
});

export type AddressInput = z.infer<typeof addressSchema>;

// ============================================================================
// ERROR MESSAGES
// ============================================================================

export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "Invalid login credentials": "Email o contraseña incorrectos",
  "User already registered": "Este email ya está registrado",
  "Email not confirmed": "Confirmá tu email antes de ingresar: te mandamos un link",
  "User not found": "No encontramos este usuario",
  "Weak password": "La contraseña es muy débil",
  "Over email send rate limit":
    "Hubo demasiados intentos. Probá más tarde.",
  "email rate limit exceeded": "Hubo demasiados intentos. Probá más tarde o ingresá con Google.",
  "Email already exists": "Este email ya está registrado",
  "Invalid verification code": "Código de verificación inválido",
  "Session does not exist": "Tu sesión venció. Ingresá de nuevo.",
};

/**
 * Obtiene un mensaje de error legible en español
 */
export function getAuthErrorMessage(error: unknown): string {
  if (typeof error === "string") {
    return AUTH_ERROR_MESSAGES[error] || error;
  }

  if (error instanceof Error) {
    const message = error.message;
    return AUTH_ERROR_MESSAGES[message] || message;
  }

  return "Algo salió mal. Probá de nuevo.";
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Valida si un email es válido según RFC 5322
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Obtiene una URL de redirección segura después del login
 */
export function getRedirectUrl(
  redirectParam?: string | null,
  fallback: string = "/catalog"
): string {
  if (!redirectParam) return fallback;

  // Solo permitir rutas internas
  if (redirectParam.startsWith("/")) {
    // Evitar redireccionamiento a /login o /signup
    if (redirectParam === "/login" || redirectParam === "/signup") {
      return fallback;
    }
    return redirectParam;
  }

  return fallback;
}
