/**
 * HomeInfoColumn — Columna lateral de info/promo para la home (cajas "4" y "5").
 *
 * Bloques de contenido con animación fade-in (reutiliza el keyframe
 * `scroll-reveal` y la clase `card-sm` del sistema de diseño). Contenido
 * estático editable acá mismo — KISS, sin CMS por ahora.
 */

import type { LucideIcon } from "lucide-react";

interface InfoItem {
  icon: LucideIcon;
  title: string;
  text: string;
}

interface HomeInfoColumnProps {
  heading: string;
  items: InfoItem[];
  className?: string;
}

export function HomeInfoColumn({
  heading,
  items,
  className = "",
}: HomeInfoColumnProps) {
  return (
    <aside className={`space-y-4 ${className}`}>
      <h3 className="font-display text-xl font-bold text-forest-900">
        {heading}
      </h3>
      {items.map((item, i) => (
        <div
          key={i}
          className="card-sm bg-white flex gap-3 items-start"
          style={{ animation: `scroll-reveal 0.6s ease-out ${i * 0.12}s both` }}
        >
          <span className="flex-shrink-0 w-9 h-9 rounded-full bg-lime-100 text-forest-900 flex items-center justify-center">
            <item.icon size={18} />
          </span>
          <div>
            <p className="font-semibold text-sm text-forest-900">{item.title}</p>
            <p className="text-xs text-ink-500 leading-relaxed">{item.text}</p>
          </div>
        </div>
      ))}
    </aside>
  );
}
