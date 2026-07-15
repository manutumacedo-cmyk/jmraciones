/**
 * Utilidades para validar dimensiones de imagen en el navegador antes de
 * subirla (ver components/admin/ImageUploader.tsx).
 */

export function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen"));
    };
    img.src = url;
  });
}

function formatRatio(ratio: number): string {
  if (Math.abs(ratio - 1) < 0.01) return "cuadrada (1:1)";
  // Redondea a fracciones simples conocidas para mostrar un mensaje legible
  // (21:9, 3:2, 3:1, etc.) en vez del número decimal crudo.
  const known: [number, string][] = [
    [21 / 9, "panorámica (21:9)"],
    [16 / 9, "panorámica (16:9)"],
    [3 / 2, "horizontal (3:2)"],
    [3 / 1, "muy ancha (3:1)"],
    [4 / 3, "horizontal (4:3)"],
  ];
  const match = known.find(([value]) => Math.abs(value - ratio) < 0.01);
  return match ? match[1] : `proporción ${ratio.toFixed(2)}:1`;
}

export function describeImageRequirement(
  aspectRatio?: number,
  minWidth?: number,
  minHeight?: number
): string {
  const parts: string[] = [];
  if (aspectRatio) parts.push(`imagen ${formatRatio(aspectRatio)}`);
  if (minWidth && minHeight) parts.push(`mínimo ${minWidth}×${minHeight}px`);
  else if (minWidth) parts.push(`ancho mínimo ${minWidth}px`);
  else if (minHeight) parts.push(`alto mínimo ${minHeight}px`);
  return parts.join(", ");
}
