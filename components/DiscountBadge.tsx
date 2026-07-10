/**
 * DiscountBadge — Badge animado con rotación suave
 * Muestra el descuento con efecto visual atractivo
 */

interface DiscountBadgeProps {
  percent: number;
  className?: string;
}

export function DiscountBadge({ percent, className = "" }: DiscountBadgeProps) {
  return (
    <div
      className={`
        absolute top-3 right-3
        bg-marigold-500 text-forest-900
        text-xs font-black
        px-3 py-1 rounded-full
        shadow-lg
        badge-rotating
        ${className}
      `}
    >
      -{percent}%
    </div>
  );
}
