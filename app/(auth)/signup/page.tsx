/**
 * /signup — Página de registro
 */

"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bone } from "lucide-react";
import { AuthForm } from "@/components/AuthForm";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

export default function SignupPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.push("/catalog");
    }
  }, [isAuthenticated, isLoading, router]);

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
            Crear Cuenta
          </h1>
          <p className="text-gray-600">
            Únete a nuestra comunidad de amantes de mascotas
          </p>
        </div>

        {/* Form */}
        <AuthForm
          type="signup"
          onSuccess={() => {
            router.push("/check-email");
          }}
        />

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-600">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="text-lime-500 hover:underline">
            Inicia sesión
          </Link>
        </div>
      </div>
    </main>
  );
}
