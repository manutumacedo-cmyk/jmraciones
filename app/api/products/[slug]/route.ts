/**
 * GET /api/products/[slug]
 * Obtener un producto específico por slug con sus variantes
 */

import { NextRequest, NextResponse } from "next/server";
import { seedProducts, seedProductVariants, seedBrands } from "@/lib/seed-products";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const product = seedProducts.find((p) => p.slug === slug);

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          error: "Product not found",
        },
        { status: 404 }
      );
    }

    const variants = seedProductVariants.filter(
      (v) => v.product_id === product.id
    );
    const brand = product.brand_id
      ? seedBrands.find((b) => b.id === product.brand_id)
      : null;

    return NextResponse.json({
      success: true,
      data: {
        ...product,
        variants,
        brand,
      },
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
