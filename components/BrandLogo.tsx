/**
 * BrandLogo — Logo de JM Agro con el lema.
 * "crema" para fondos verdes, "verde" para fondos claros.
 */

interface BrandLogoProps {
  variant?: "crema" | "verde";
  className?: string;
}

export function BrandLogo({ variant = "verde", className = "h-14" }: BrandLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/brand/jm-agro-${variant}.svg`}
      alt="JM Agro. Calidad y confianza en cada producto"
      className={`w-auto ${className}`}
    />
  );
}
