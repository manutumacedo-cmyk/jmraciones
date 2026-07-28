/**
 * ImageUploader — Sube una imagen a un bucket de Supabase Storage
 * y devuelve la URL pública. Reutilizable en cualquier pantalla de admin.
 *
 * Valida dimensiones antes de subir (aspectRatio/minWidth/minHeight) para
 * que las fotos no queden recortadas de forma inconsistente por el
 * object-cover del lugar donde se muestran.
 */

"use client";

import { useRef, useState } from "react";
import { supabaseAuth } from "@/lib/auth-client";
import { getImageDimensions, describeImageRequirement, resizeImage } from "@/lib/image-dimensions";

interface ImageUploaderProps {
  bucket: string;
  value?: string | null;
  onUploaded: (publicUrl: string, mediaType: "image" | "video") => void;
  label?: string;
  allowVideo?: boolean;
  mediaType?: "image" | "video";
  /** Proporción ancho/alto requerida (ej. 1 para cuadrada, 16/9 para panorámica). Tolerancia ±3%. */
  aspectRatio?: number;
  minWidth?: number;
  minHeight?: number;
}

export function ImageUploader({
  bucket,
  value,
  onUploaded,
  label = "Imagen",
  allowVideo = false,
  mediaType = "image",
  aspectRatio,
  minWidth,
  minHeight,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    const isVideo = file.type.startsWith("video/");
    if (!isVideo && (aspectRatio || minWidth || minHeight)) {
      try {
        const { width, height } = await getImageDimensions(file);

        if (minWidth && width < minWidth) {
          setError(`La imagen debe medir al menos ${minWidth}px de ancho (subiste ${width}px).`);
          if (inputRef.current) inputRef.current.value = "";
          return;
        }
        if (minHeight && height < minHeight) {
          setError(`La imagen debe medir al menos ${minHeight}px de alto (subiste ${height}px).`);
          if (inputRef.current) inputRef.current.value = "";
          return;
        }
        if (aspectRatio) {
          const actual = width / height;
          const tolerance = 0.03;
          if (Math.abs(actual - aspectRatio) / aspectRatio > tolerance) {
            setError(
              `Esta imagen necesita ${describeImageRequirement(aspectRatio, minWidth, minHeight)} (subiste ${width}×${height}px).`
            );
            if (inputRef.current) inputRef.current.value = "";
            return;
          }
        }
      } catch {
        // Si no se puede leer la imagen para medirla, dejamos que la subida
        // siga su curso normal en vez de bloquear al usuario.
      }
    }

    if (!isVideo) {
      setIsOptimizing(true);
      try {
        file = await resizeImage(file);
      } catch {
        // Si falla la optimización, subimos el archivo original tal cual.
      } finally {
        setIsOptimizing(false);
      }
    }

    setIsUploading(true);

    try {
      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabaseAuth.storage
        .from(bucket)
        .upload(path, file, { upsert: false });

      if (uploadError) throw uploadError;

      const { data } = supabaseAuth.storage.from(bucket).getPublicUrl(path);
      onUploaded(data.publicUrl, isVideo ? "video" : "image");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir el archivo");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      {(aspectRatio || minWidth || minHeight) && (
        <p className="text-xs text-gray-500 mb-2">
          Requiere {describeImageRequirement(aspectRatio, minWidth, minHeight)}. El peso y la
          resolución se optimizan solos al subir, no hace falta achicarla vos.
        </p>
      )}

      {value &&
        (mediaType === "video" ? (
          <video
            src={value}
            controls
            muted
            className="w-full h-32 object-cover rounded-lg border border-gray-200 mb-2"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt=""
            className="w-full h-32 object-cover rounded-lg border border-gray-200 mb-2"
          />
        ))}

      <input
        ref={inputRef}
        type="file"
        accept={allowVideo ? "image/*,video/*" : "image/*"}
        onChange={handleFileChange}
        disabled={isUploading || isOptimizing}
        className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100 disabled:opacity-50"
      />

      {isOptimizing && (
        <p className="text-xs text-gray-500 mt-1">Optimizando imagen...</p>
      )}
      {isUploading && (
        <p className="text-xs text-gray-500 mt-1">Subiendo...</p>
      )}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
