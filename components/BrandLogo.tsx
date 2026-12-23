/**
 * BrandLogo — Logo de JM Raciones (el mismo de Instagram).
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
      src={`/brand/logo-${variant}.webp`}
      alt="JM Raciones"
      width={480}
      height={376}
      className={`w-auto ${className}`}
    />
  );
}
