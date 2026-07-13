/**
 * Hook para obtener token de autenticación en admin.
 * Redirige a /login si no hay sesión, para no duplicar esa lógica en cada página.
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseAuth } from "@/lib/auth-client";

export function useAdminAuth() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function getToken() {
      try {
        const {
          data: { session },
        } = await supabaseAuth.auth.getSession();

        if (!session) {
          router.push("/login");
          return;
        }

        setToken(session.access_token);
      } finally {
        setIsLoading(false);
      }
    }

    getToken();
  }, [router]);

  return { token, isLoading };
}
