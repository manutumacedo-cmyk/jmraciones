/**
 * /login — Página de inicio de sesión
 */

"use client";

import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { AuthForm } from "@/components/AuthForm";
import { useAuth } from "@/hooks/useAuth";
import { getSafeRedirect } from "@/lib/utils";
import { Suspense, useEffect } from "react";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isLoading } = useAuth();
  const redirect = getSafeRedirect(searchParams.get("redirect"));

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.push(redirect);
    }
  }, [isAuthenticated, isLoading, router, redirect]);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-cream-100 animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-[70vh] bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Ingresar
          </h1>
          <p className="text-gray-600">
            Ingresá para hacer pedidos y ver los que ya hiciste
          </p>
        </div>

        {/* Form */}
        <AuthForm
          type="login"
          onSuccess={() => {
            router.push(redirect);
          }}
        />

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-600">
          ¿No tenés cuenta?{" "}
          <Link href="/signup" className="text-forest-900 hover:underline">
            Creá una
          </Link>
        </div>

        <div className="mt-4 text-center text-sm text-gray-600">
          <Link href="/forgot-password" className="text-forest-900 hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center bg-gray-50">
          <div className="w-12 h-12 rounded-full bg-cream-100 animate-pulse" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
