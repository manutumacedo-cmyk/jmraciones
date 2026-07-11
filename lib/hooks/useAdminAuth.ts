/**
 * Hook para obtener token de autenticación en admin
 */

"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function useAdminAuth() {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function getToken() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session) {
          setError("Not authenticated");
          setToken(null);
          return;
        }

        setToken(session.access_token);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to get auth token"
        );
      } finally {
        setIsLoading(false);
      }
    }

    getToken();
  }, []);

  return { token, isLoading, error };
}
