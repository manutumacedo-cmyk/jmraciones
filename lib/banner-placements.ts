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
