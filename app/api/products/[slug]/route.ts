/**
 * GET /api/products/[slug]
 * Obtener un producto específico por slug con sus variantes
 */

import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { PUBLIC_VARIANT_COLUMNS, sortVariants } from "@/lib/public-columns";
import { OLD_SLUGS } from "@/lib/old-slugs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const findBySlug = (value: string) =>
      supabase
        .from("products")
        .select(`*, brand:brands(*), variants:product_variants(${PUBLIC_VARIANT_COLUMNS})`)
        .eq("slug", value)
        // Un producto despublicado no debe ser accesible por URL directa
        .eq("is_active", true)
        .maybeSingle();

    let { data: product, error } = await findBySlug(slug);
    const newSlug = OLD_SLUGS[slug];
    if (!error && !product && newSlug) {
      ({ data: product, error } = await findBySlug(newSlug));
    }

    // Un corte de la base no es lo mismo que un producto que no existe
    if (error) throw new Error(error.message);

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          error: "Product not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { ...product, variants: sortVariants(product.variants) },
    });
  } catch (error) {
    console.error(`GET /api/products/[slug] error:`, error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch product",
      },
      { status: 500 }
    );
  }
}
