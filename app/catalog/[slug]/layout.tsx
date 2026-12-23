/**
 * Título, descripción y foto propios de cada producto: es lo que muestran
 * Google y WhatsApp cuando se comparte el link.
 */

import type { Metadata } from "next";
import { OLD_SLUGS } from "@/lib/old-slugs";
import { visiblePrices } from "@/lib/pricing";
import { supabase } from "@/lib/supabase";
import { formatCurrency } from "@/lib/utils";

interface Props {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const raw = decodeURIComponent((await params).slug);
  const slug = OLD_SLUGS[raw] ?? raw;

  const { data: product, error } = await supabase
    .from("products")
    .select("name, description, image_url, variants:product_variants(price)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) return {}; // sin base, queda el título general
  if (!product) return { title: "Producto no encontrado" };

  const prices = visiblePrices(product.variants);
  const from = prices.length > 0 ? ` Desde ${formatCurrency(Math.min(...prices))}.` : "";
  const description = `${product.description ?? product.name}${from} Envíos a todo Uruguay.`;

  return {
    title: product.name,
    description,
    alternates: { canonical: `/catalog/${encodeURIComponent(slug)}` },
    openGraph: {
      title: product.name,
      description,
      type: "website",
      locale: "es_UY",
      images: product.image_url ? [product.image_url] : undefined,
    },
  };
}

export default function ProductLayout({ children }: Props) {
  return children;
}
