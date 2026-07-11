/**
 * AuthContext — Contexto global para autenticación
 * Proporciona sesión de usuario a toda la app
 */

"use client";

import React, { createContext, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseAuth } from "@/lib/auth-client";
import type { User } from "@supabase/supabase-js";
import type { User as DBUser } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  dbUser: DBUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName: string) => Promise<void>;
  signupWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  updateProfile: (updates: Partial<DBUser>) => Promise<void>;
  error: string | null;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<DBUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // =========================================================================
  // INICIALIZAR SESIÓN AL MONTAR
  // =========================================================================
  useEffect(() => {
    let isMounted = true;

    const initSession = async () => {
      try {
        // Primero, obtener la sesión actual
        const {
          data: { session },
        } = await supabaseAuth.auth.getSession();

        console.log("[AuthContext] getSession result:", session ? "HAS SESSION" : "NO SESSION");

        if (isMounted) {
          if (session?.user) {
            console.log("[AuthContext] setUser from getSession:", session.user.email);
            setUser(session.user);
          } else {
            // Si no hay sesión, intenta obtener el usuario actual
            // (más confiable que getSession en algunos casos)
            console.log("[AuthContext] Trying getUser()...");
            const { data: { user } } = await supabaseAuth.auth.getUser();
            if (user) {
              console.log("[AuthContext] setUser from getUser:", user.email);
              setUser(user);
            } else {
              console.log("[AuthContext] No user found");
            }
          }
        }
      } catch (err) {
        console.error("Error inicializando sesión:", err);
      } finally {
        if (isMounted) {
          console.log("[AuthContext] setIsLoading(false)");
          setIsLoading(false);
        }
      }
    };

    initSession();

    // Suscribirse a cambios de autenticación
    const {
      data: { subscription },
    } = supabaseAuth.auth.onAuthStateChange(async (event, session) => {
      if (isMounted) {
        setUser(session?.user || null);

        if (!session?.user) {
          setDbUser(null);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // =========================================================================
  // MÉTODOS DE AUTENTICACIÓN
  // =========================================================================

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      const { error: signInError } = await supabaseAuth.auth.signInWithPassword(
        {
          email,
          password,
        }
      );

      if (signInError) throw signInError;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al iniciar sesión";
      setError(message);
      throw err;
    }
  }, []);

  const signup = useCallback(
    async (email: string, password: string, fullName: string) => {
      setError(null);
      try {
        const { error: signUpError } = await supabaseAuth.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
            emailRedirectTo: `${
              typeof window !== "undefined" ? window.location.origin : ""
            }/callback`,
          },
        });

        if (signUpError) throw signUpError;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Error al registrarse";
        setError(message);
        throw err;
      }
    },
    []
  );

  const signupWithGoogle = useCallback(async () => {
    setError(null);
    try {
      const { error } = await supabaseAuth.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${
            typeof window !== "undefined" ? window.location.origin : ""
          }/callback`,
        },
      });

      if (error) throw error;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error con Google OAuth";
      setError(message);
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    setError(null);
    try {
      const { error } = await supabaseAuth.auth.signOut();
      if (error) throw error;
      setUser(null);
      setDbUser(null);
      router.push("/");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al cerrar sesión";
      setError(message);
      throw err;
    }
  }, [router]);

  const resetPassword = useCallback(async (email: string) => {
    setError(null);
    try {
      const { error } = await supabaseAuth.auth.resetPasswordForEmail(email, {
        redirectTo: `${
          typeof window !== "undefined" ? window.location.origin : ""
        }/auth/reset-password`,
      });

      if (error) throw error;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al resetear contraseña";
      setError(message);
      throw err;
    }
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    setError(null);
    try {
      const { error } = await supabaseAuth.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al actualizar contraseña";
      setError(message);
      throw err;
    }
  }, []);

  const updateProfile = useCallback(async (updates: Partial<DBUser>) => {
    setError(null);
    try {
      // Actualizar datos en tabla 'users' vía API route
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al actualizar perfil");
      }

      const { data } = await res.json();
      setDbUser(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al actualizar perfil";
      setError(message);
      throw err;
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        dbUser,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        signupWithGoogle,
        logout,
        resetPassword,
        updatePassword,
        updateProfile,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
