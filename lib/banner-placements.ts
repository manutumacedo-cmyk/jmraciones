/**
 * Ubicaciones donde se renderizan los banners. Agregar acá una clave nueva
 * (no requiere migración: la columna placement es TEXT libre) y consumirla en
 * el componente correspondiente con fetch("/api/banners?placement=...").
 */
export const PLACEMENT_LABELS: Record<string, string> = {
  hero: "Carrusel principal (catálogo)",
  brands: "Marcas / animaciones",
  promo: "Franja de ofertas",
  // --- Home (app/page.tsx) ---
  home_hero_left: "Home · Slot hero izquierda",
  home_hero_center: "Home · Slot hero centro",
  home_hero_right: "Home · Slot hero derecha",
  home_promo_wide: "Home · Slot ancho inferior",
};

/**
 * Proporción (ancho / alto) requerida por ubicación, ajustada al tamaño real
 * de la caja donde se renderiza cada banner (ver className en
 * AnnouncementCarousel.tsx, BrandsBanner.tsx y los BannerSlot de app/page.tsx).
 * Se valida en la subida (ImageUploader) para evitar recortes inconsistentes.
 */
export const PLACEMENT_ASPECT_RATIOS: Record<string, number> = {
  hero: 21 / 9,
  brands: 3 / 2,
  promo: 3 / 2,
  home_hero_left: 21 / 9,
  home_hero_center: 21 / 9,
  home_hero_right: 21 / 9,
  home_promo_wide: 3 / 1,
};
