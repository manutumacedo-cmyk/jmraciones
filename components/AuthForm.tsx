/**
 * AuthForm — Formulario reutilizable para login/signup
 * Valida con Zod y muestra errores
 */

"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  loginSchema,
  signupSchema,
  getAuthErrorMessage,
  type LoginInput,
  type SignupInput,
} from "@/lib/auth-utils";
import { GoogleButton } from "./GoogleButton";

interface AuthFormProps {
  type: "login" | "signup";
  onSuccess?: () => void;
}

export function AuthForm({ type, onSuccess }: AuthFormProps) {
  const { login, signup, error, clearError } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // State para signup
  const [fullName, setFullName] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [passwordConfirm, setPasswordConfirm] = useState("");

  // State común
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormErrors({});
    clearError();
    setIsLoading(true);

    try {
      if (type === "login") {
        const validated = loginSchema.parse({ email, password });
        await login(validated.email, validated.password);
      } else {
        const validated = signupSchema.parse({
          email,
          password,
          password_confirm: passwordConfirm,
          full_name: fullName,
          accept_terms: acceptTerms,
        });
        await signup(validated.email, validated.password, validated.full_name);
      }

      onSuccess?.();
    } catch (err) {
      if (err instanceof Error) {
        // Errores de validación Zod
        if ("errors" in err && Array.isArray((err as any).errors)) {
          const errors: Record<string, string> = {};
          (err as any).errors.forEach((e: any) => {
            const path = e.path.join(".");
            errors[path] = e.message;
          });
          setFormErrors(errors);
        } else {
          // Error de Supabase
          const message = getAuthErrorMessage(err.message);
          setFormErrors({ submit: message });
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Error general */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Full Name (solo signup) */}
        {type === "signup" && (
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Nombre Completo
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-700 ${
                formErrors.full_name ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Juan Pérez"
            />
            {formErrors.full_name && (
              <p className="text-red-500 text-xs mt-1">{formErrors.full_name}</p>
            )}
          </div>
        )}

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-700 ${
              formErrors.email ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="tu@email.com"
          />
          {formErrors.email && (
            <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-700 ${
              formErrors.password ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="••••••••"
          />
          {formErrors.password && (
            <p className="text-red-500 text-xs mt-1">{formErrors.password}</p>
          )}
          {type === "signup" && (
            <p className="text-xs text-gray-500 mt-1">
              Mínimo 8 caracteres, incluir mayúsculas y números
            </p>
          )}
        </div>

        {/* Password Confirm (solo signup) */}
        {type === "signup" && (
          <div>
            <label
              htmlFor="passwordConfirm"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Confirmar Contraseña
            </label>
            <input
              id="passwordConfirm"
              type="password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-700 ${
                formErrors.password_confirm ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="••••••••"
            />
            {formErrors.password_confirm && (
              <p className="text-red-500 text-xs mt-1">
                {formErrors.password_confirm}
              </p>
            )}
          </div>
        )}

        {/* Accept Terms (solo signup) */}
        {type === "signup" && (
          <div className="flex items-start gap-2">
            <input
              id="acceptTerms"
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-1 rounded"
            />
            <label
              htmlFor="acceptTerms"
              className="text-sm text-gray-700 cursor-pointer"
            >
              Acepto los{" "}
              <a
                href="/terms"
                target="_blank"
                className="text-forest-900 hover:underline"
              >
                términos y condiciones
              </a>
            </label>
            {formErrors.accept_terms && (
              <p className="text-red-500 text-xs">{formErrors.accept_terms}</p>
            )}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-forest-900 text-cream-50 font-semibold py-2 rounded-lg hover:bg-forest-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading
            ? "Procesando..."
            : type === "login"
              ? "Iniciar Sesión"
              : "Registrarse"}
        </button>

        {/* Divider */}
        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">o continúa con</span>
          </div>
        </div>

        {/* Google Button */}
        <GoogleButton />
      </form>
    </div>
  );
}
