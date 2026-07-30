/**
 * GET /api/catalog-filters — Categorías y marcas para los filtros del catálogo
 *
 * Devuelve marcas y categorías ordenadas por relevancia (cantidad de
 * productos activos) en vez de alfabético — así el filtro no es "acá tenés
 * todo, hacé lo que quieras" sino que prioriza lo que más mueve el negocio.
 * También marca qué marcas/categorías tienen productos con descuento activo.
 */

import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { uniqueDisplayTags } from "@/lib/tags";

export async function GET() {
  try {
    const [
      { data: categories, error: categoriesError },
      { data: brands, error: brandsError },
      { data: products, error: productsError },
    ] = await Promise.all([
      supabase.from("categories").select("*"),
      supabase.from("brands").select("*"),
      supabase
        .from("products")
        .select("category_id, brand_id, discount_percent, tags, variants:product_variants(id)")
        .eq("is_active", true),
    ]);

    if (categoriesError || brandsError || productsError) {
      throw new Error(
        (categoriesError || brandsError || productsError)?.message ||
          "Failed to fetch filters"
      );
    }

    // Los conteos tienen que coincidir con lo que GET /api/products muestra:
    // un producto sin raciones no llega al catálogo, así que tampoco cuenta
    // acá (si no, un filtro dice "3" y devuelve 1 resultado).
    const activeProducts = (products || []).filter(
      (p) => ((p.variants as { id: number }[] | null) || []).length > 0
    );

    function rank<T extends { id: number }>(
      items: T[],
      key: "category_id" | "brand_id"
    ) {
      return items
        .map((item) => {
          const matching = activeProducts.filter((p) => p[key] === item.id);
          return {
            ...item,
            productCount: matching.length,
            hasDiscount: matching.some((p) => (p.discount_percent || 0) > 0),
          };
        })
        .sort((a, b) => b.productCount - a.productCount || a.id - b.id);
    }

    const rankedCategories = rank(categories || [], "category_id");
    const rankedBrands = rank(brands || [], "brand_id");

    const tags = uniqueDisplayTags(activeProducts.flatMap((p) => p.tags || []));

    const hasAnyDiscount = activeProducts.some((p) => (p.discount_percent || 0) > 0);

    return NextResponse.json({
      success: true,
      data: {
        categories: rankedCategories,
        brands: rankedBrands,
        tags,
        hasAnyDiscount,
      },
    });
  } catch (error) {
    console.error("GET /api/catalog-filters error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch catalog filters" },
      { status: 500 }
    );
  }
}
