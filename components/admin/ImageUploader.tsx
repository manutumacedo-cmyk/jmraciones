/**
 * ImageUploader — Sube una imagen o video a un bucket de Supabase Storage
 * y devuelve la URL pública. Reutilizable en cualquier pantalla de admin.
 *
 * No rechaza imágenes por su proporción: recorta centrada a la forma del
 * lugar donde se va a mostrar (`aspectRatio`) y optimiza peso/resolución.
 * Si la foto es más chica de lo ideal avisa, pero igual la sube.
 */

"use client";

import { useRef, useState } from "react";
import { supabaseAuth } from "@/lib/auth-client";
import {
  getImageDimensions,
  describeAspectRatio,
  prepareImage,
} from "@/lib/image-dimensions";

interface ImageUploaderProps {
  bucket: string;
  value?: string | null;
  onUploaded: (publicUrl: string, mediaType: "image" | "video") => void;
  label?: string;
  allowVideo?: boolean;
  mediaType?: "image" | "video";
  /** Forma del lugar donde se muestra (1 = cuadrada, 16/9 = panorámica). La imagen se recorta a esto. */
  aspectRatio?: number;
  /** Resolución ideal. Si la imagen es menor solo se advierte, no se bloquea. */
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
  const [warning, setWarning] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setWarning(null);

    const isVideo = file.type.startsWith("video/");

    if (!isVideo) {
      // Aviso (no bloqueante) si la foto está por debajo de la resolución ideal.
      if (minWidth || minHeight) {
        try {
          const { width, height } = await getImageDimensions(file);
          if ((minWidth && width < minWidth) || (minHeight && height < minHeight)) {
            setWarning(
              `La imagen es de ${width}×${height}px; lo ideal es al menos ${minWidth ?? "?"}×${minHeight ?? "?"}px. Se subió igual, pero puede verse algo borrosa.`
            );
          }
        } catch {
          // Si no se puede medir, seguimos con la subida igual.
        }
      }

      setIsOptimizing(true);
      try {
        file = await prepareImage(file, { aspectRatio });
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
      <label className="block text-sm font-medium text-ink-900 mb-2">
        {label}
      </label>

      <p className="text-xs text-ink-500 mb-2">
        Subí cualquier foto o video: se recorta solo
        {aspectRatio ? ` a la forma ${describeAspectRatio(aspectRatio)}` : ""} y se
        optimiza el peso. No hace falta que la edites vos.
      </p>

      {/* La preview va acotada en ancho: a ancho completo, una foto cuadrada
          empuja el resto del formulario fuera de pantalla. */}
      {value && (
        <div
          className="relative w-full max-w-sm mb-2 rounded-md overflow-hidden border border-ink-200 bg-cream-50"
          style={aspectRatio ? { aspectRatio: String(aspectRatio) } : undefined}
        >
          {mediaType === "video" ? (
            <video src={value} controls muted className="w-full h-full object-cover" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="w-full h-full object-cover" />
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={allowVideo ? "image/*,video/*" : "image/*"}
        onChange={handleFileChange}
        disabled={isUploading || isOptimizing}
        className="w-full text-sm text-ink-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-lime-100 file:text-forest-700 file:font-semibold hover:file:bg-lime-500 hover:file:text-forest-900 file:cursor-pointer disabled:opacity-50"
      />

      {isOptimizing && (
        <p className="text-xs text-ink-500 mt-1">Adaptando imagen...</p>
      )}
      {isUploading && <p className="text-xs text-ink-500 mt-1">Subiendo...</p>}
      {warning && <p className="text-xs text-marigold-600 mt-1">{warning}</p>}
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}
