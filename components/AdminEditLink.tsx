/**
 * AdminEditLink — Acceso directo de edición sobre el sitio público, visible
 * solo para usuarios admin. Lleva a la pantalla exacta del admin para
 * editar el producto/banner/sección que se está mirando.
 */

"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface AdminEditLinkProps {
  href: string;
  label?: string;
  className?: string;
}

export function AdminEditLink({ href, label = "Editar", className = "" }: AdminEditLinkProps) {
  const { isAdmin } = useAuth();

  if (!isAdmin) return null;

  return (
    <Link
      href={href}
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center gap-1 bg-forest-900/90 text-white text-xs font-semibold px-2 py-1 rounded-full hover:bg-forest-700 transition-colors z-10 ${className}`}
      title="Editar en el panel de admin"
    >
      <Pencil size={12} /> {label}
    </Link>
  );
}
