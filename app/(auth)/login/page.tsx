/**
 * /login — Página de inicio de sesión
 */

"use client";

import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Bone } from "lucide-react";
import { AuthForm } from "@/components/AuthForm";
import { useAuth } from "@/hooks/useAuth";
import { Suspense, useEffect } from "react";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isLoading } = useAuth();
  // Solo se acepta un path relativo interno: evita un open redirect si alguien
  // arma un link tipo /login?redirect=https://sitio-falso.com
  const redirectParam = searchParams.get("redirect");
  const redirect =
    redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : "/catalog";

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.push(redirect);
    }
  }, [isAuthenticated, isLoading, router, redirect]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-lime-100 animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <div className="flex items-center gap-2 justify-center">
              <Bone size={28} className="text-lime-500" />
              <span className="text-2xl font-bold text-gray-900">
                JMRaciones
              </span>
            </div>
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bienvenido
          </h1>
          <p className="text-gray-600">
            Inicia sesión para acceder a tu cuenta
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
          ¿No tienes cuenta?{" "}
          <Link href="/signup" className="text-lime-500 hover:underline">
            Regístrate aquí
          </Link>
        </div>

        <div className="mt-4 text-center text-sm text-gray-600">
          <Link href="/forgot-password" className="text-lime-500 hover:underline">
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
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="w-12 h-12 rounded-full bg-lime-100 animate-pulse" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
