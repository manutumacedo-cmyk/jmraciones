import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";
import { supabase } from "@/lib/supabase";

export const revalidate = 3600;

/** Mapa del sitio para que Google encuentre cada producto. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data } = await supabase
    .from("products")
    .select("slug, updated_at")
    .eq("is_active", true);

  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/catalog`, priority: 0.9 },
    { url: `${SITE_URL}/terms`, priority: 0.2 },
    { url: `${SITE_URL}/privacidad`, priority: 0.2 },
    ...(data ?? []).map((product) => ({
      url: `${SITE_URL}/catalog/${encodeURIComponent(product.slug)}`,
      lastModified: product.updated_at ?? undefined,
      priority: 0.7,
    })),
  ];
}
