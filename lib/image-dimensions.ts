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

/**
 * Achica y comprime una imagen en el navegador antes de subirla, para no
 * acumular fotos de cámara (varios MB, miles de px) contra el límite de
 * 500MB del plan gratis de Supabase Storage. No toca el archivo si ya
 * entra dentro de maxDimension.
 */
export async function resizeImage(
  file: File,
  maxDimension = 1600,
  quality = 0.82
): Promise<File> {
  const { width, height } = await getImageDimensions(file);

  if (width <= maxDimension && height <= maxDimension) {
    return file;
  }

  const scale = maxDimension / Math.max(width, height);
  const targetWidth = Math.round(width * scale);
  const targetHeight = Math.round(height * scale);

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("No se pudo leer la imagen"));
      el.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality)
    );
    if (!blob) return file;

    const newName = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return new File([blob], newName, { type: "image/webp" });
  } finally {
    URL.revokeObjectURL(url);
  }
}
