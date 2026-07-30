/**
 * Utilidades para preparar una imagen en el navegador antes de subirla
 * (ver components/admin/ImageUploader.tsx).
 *
 * Criterio: **nunca rechazar una foto por su proporción**. El lugar donde se
 * muestra define la forma, así que la imagen se recorta centrada a esa forma
 * al subirla. El usuario sube lo que tiene y se adapta solo.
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

/** Nombre legible de una proporción, para explicarle al usuario cómo se va a recortar. */
export function describeAspectRatio(ratio: number): string {
  if (Math.abs(ratio - 1) < 0.01) return "cuadrada (1:1)";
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

/** Área de recorte centrada que llena `aspectRatio` sin deformar (equivale a object-cover). */
export function coverCrop(width: number, height: number, aspectRatio: number) {
  const actual = width / height;
  if (actual > aspectRatio) {
    const sw = height * aspectRatio;
    return { sx: (width - sw) / 2, sy: 0, sw, sh: height };
  }
  const sh = width / aspectRatio;
  return { sx: 0, sy: (height - sh) / 2, sw: width, sh };
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("No se pudo leer la imagen"));
    el.src = url;
  });
}

/**
 * Deja la imagen lista para subir: la recorta centrada a `aspectRatio` (si se
 * pide) y la achica a `maxDimension` para no acumular fotos de cámara de
 * varios MB contra el límite de 500MB del plan gratis de Supabase Storage.
 *
 * Devuelve el archivo original si no hay nada que hacer, o si el navegador no
 * puede procesar la imagen — subir algo siempre es mejor que bloquear.
 */
export async function prepareImage(
  file: File,
  options: { aspectRatio?: number; maxDimension?: number; quality?: number } = {}
): Promise<File> {
  const { aspectRatio, maxDimension = 1600, quality = 0.82 } = options;

  let width: number;
  let height: number;
  try {
    ({ width, height } = await getImageDimensions(file));
  } catch {
    return file;
  }

  const crop = aspectRatio
    ? coverCrop(width, height, aspectRatio)
    : { sx: 0, sy: 0, sw: width, sh: height };

  const scale = Math.min(1, maxDimension / Math.max(crop.sw, crop.sh));
  const targetWidth = Math.round(crop.sw * scale);
  const targetHeight = Math.round(crop.sh * scale);

  const needsCrop = crop.sw !== width || crop.sh !== height;
  if (!needsCrop && scale === 1) {
    return file;
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(
      img,
      crop.sx,
      crop.sy,
      crop.sw,
      crop.sh,
      0,
      0,
      targetWidth,
      targetHeight
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality)
    );
    if (!blob) return file;

    const newName = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return new File([blob], newName, { type: "image/webp" });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}
