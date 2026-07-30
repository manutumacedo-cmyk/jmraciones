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
  home_hero_main: "Home · Imagen/video grande del hero",
  home_hero_left: "Home · Slot hero izquierda",
  home_hero_center: "Home · Slot hero centro",
  home_hero_right: "Home · Slot hero derecha",
  home_video: "Home · Video destacado",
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
  home_hero_main: 4 / 3,
  home_hero_left: 21 / 9,
  home_hero_center: 21 / 9,
  home_hero_right: 21 / 9,
  home_video: 16 / 9,
  home_promo_wide: 3 / 1,
};

/**
 * Qué se ve en cada ubicación, para orientar al admin cuando decide dónde
 * cargar una promoción (se muestra en /admin/banners).
 */
export const PLACEMENT_HINTS: Record<string, string> = {
  hero: "Carrusel grande arriba del catálogo.",
  brands: "Tira de marcas o animaciones.",
  promo: "Franja de ofertas del catálogo.",
  home_hero_main: "Lo primero que se ve al entrar, al lado del título. Ideal para tu mejor promoción o un video corto.",
  home_hero_left: "Caja chica izquierda, debajo del hero.",
  home_hero_center: "Caja chica del centro, debajo del hero.",
  home_hero_right: "Caja chica derecha, debajo del hero.",
  home_video: "Video destacado a mitad del home, con sonido y controles.",
  home_promo_wide: "Franja ancha debajo de los productos.",
};

/** Agrupación por página, para listar las ubicaciones ordenadas en el admin. */
export const PLACEMENT_GROUPS: { label: string; placements: string[] }[] = [
  {
    label: "Página de inicio",
    placements: [
      "home_hero_main",
      "home_hero_left",
      "home_hero_center",
      "home_hero_right",
      "home_video",
      "home_promo_wide",
    ],
  },
  {
    label: "Catálogo",
    placements: ["hero", "brands", "promo"],
  },
];
