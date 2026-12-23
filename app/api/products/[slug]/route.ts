/**
 * GET /api/products/[slug]
 * Obtener un producto específico por slug con sus variantes
 */

import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { PUBLIC_VARIANT_COLUMNS } from "@/lib/public-columns";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const { data: product, error } = await supabase
      .from("products")
      .select(`*, brand:brands(*), variants:product_variants(${PUBLIC_VARIANT_COLUMNS})`)
      .eq("slug", slug)
      // Un producto despublicado no debe ser accesible por URL directa
      .eq("is_active", true)
      .single();

    if (error || !product) {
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
      data: product,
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
