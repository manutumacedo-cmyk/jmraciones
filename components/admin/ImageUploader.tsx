/**
 * ImageUploader — Sube una imagen a un bucket de Supabase Storage
 * y devuelve la URL pública. Reutilizable en cualquier pantalla de admin.
 */

"use client";

import { useRef, useState } from "react";
import { supabaseAuth } from "@/lib/auth-client";

interface ImageUploaderProps {
  bucket: string;
  value?: string | null;
  onUploaded: (publicUrl: string, mediaType: "image" | "video") => void;
  label?: string;
  allowVideo?: boolean;
  mediaType?: "image" | "video";
}

export function ImageUploader({
  bucket,
  value,
  onUploaded,
  label = "Imagen",
  allowVideo = false,
  mediaType = "image",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);

    try {
      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabaseAuth.storage
        .from(bucket)
        .upload(path, file, { upsert: false });

      if (uploadError) throw uploadError;

      const { data } = supabaseAuth.storage.from(bucket).getPublicUrl(path);
      onUploaded(data.publicUrl, file.type.startsWith("video/") ? "video" : "image");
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
        disabled={isUploading}
        className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100 disabled:opacity-50"
      />

      {isUploading && (
        <p className="text-xs text-gray-500 mt-1">Subiendo...</p>
      )}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
