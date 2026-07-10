/**
 * GoogleButton — Botón de autenticación con Google OAuth
 */

"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

export function GoogleButton() {
  const { signupWithGoogle, error } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    setIsLoading(true);
    try {
      await signupWithGoogle();
    } catch (err) {
      console.error("Error con Google OAuth:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isLoading || !!error}
      className="w-full bg-white border border-gray-300 text-gray-900 font-semibold py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.85 4.05-1.26 1.24-3.23 2.62-6.02 2.62-4.84 0-8.74-3.9-8.74-8.74s3.9-8.74 8.74-8.74c2.6 0 4.6 1.08 6 2.24l2.44-2.52c.5-.5 1.095-.82 1.84-1.084C19.622 1.246 18.330.748 16.536.748c-7.145 0-12.668 5.716-12.668 12.752 0 7.036 5.523 12.752 12.668 12.752 3.355 0 5.967-1.034 7.95-3.014 1.92-1.898 3.01-4.755 3.01-8.112 0-.878-.04-1.735-.1-2.58h-10.86z"
        />
      </svg>
      {isLoading ? "Conectando..." : "Google"}
    </button>
  );
}
