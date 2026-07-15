/**
 * /callback — Maneja OAuth callback desde Supabase
 * Redirige automáticamente después de autenticar
 */

"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseAuth } from "@/lib/auth-client";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Supabase maneja automáticamente la URL con el token
        const { data, error } = await supabaseAuth.auth.getSession();

        if (error || !data.session) {
          router.push("/login?error=auth_failed");
          return;
        }

        // Redirigir a donde venía o a /catalog.
        // Solo se acepta un path relativo interno (empieza con "/" y no "//"):
        // evita un open redirect si alguien arma un link tipo
        // /callback?redirect=https://sitio-falso.com o //sitio-falso.com
        const redirectParam = searchParams.get("redirect");
        const redirect =
          redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
            ? redirectParam
            : "/catalog";
        router.push(redirect);
      } catch (err) {
        console.error("Error en callback:", err);
        router.push("/login?error=callback_error");
      }
    };

    handleCallback();
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-lime-100 animate-pulse mx-auto mb-4" />
        <p className="text-gray-600">Completando autenticación...</p>
      </div>
    </div>
  );
}

export default function CallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="w-12 h-12 rounded-full bg-lime-100 animate-pulse" />
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
