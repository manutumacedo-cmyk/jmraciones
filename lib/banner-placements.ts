/**
 * Ubicaciones donde se renderizan los banners. Agregar acá una clave nueva
 * (no requiere migración: la columna placement es TEXT libre) y consumirla en
 * el componente correspondiente con fetch("/api/banners?placement=...").
 */
export const PLACEMENT_LABELS: Record<string, string> = {
  home_video: "Home · Video destacado",
  home_promo_wide: "Home · Slot ancho inferior",
};

/**
 * Proporción (ancho / alto) requerida por ubicación, ajustada al tamaño real
 * de la caja donde se renderiza cada banner (ver los BannerSlot de
 * app/page.tsx).
 * Se valida en la subida (ImageUploader) para evitar recortes inconsistentes.
 */
export const PLACEMENT_ASPECT_RATIOS: Record<string, number> = {
  home_video: 16 / 9,
  home_promo_wide: 3 / 1,
};

/**
 * Qué se ve en cada ubicación, para orientar al admin cuando decide dónde
 * cargar una promoción (se muestra en /admin/banners).
 */
export const PLACEMENT_HINTS: Record<string, string> = {
  home_video: "Video debajo de los productos, con sonido y controles.",
  home_promo_wide: "Franja ancha debajo de los productos.",
};

/** Agrupación por página, para listar las ubicaciones ordenadas en el admin. */
export const PLACEMENT_GROUPS: { label: string; placements: string[] }[] = [
  {
    label: "Página de inicio",
    placements: ["home_promo_wide", "home_video"],
  },
];
