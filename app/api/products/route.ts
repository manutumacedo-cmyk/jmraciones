/**
 * GET /api/products
 * Listar productos con filtros y búsqueda
 *
 * Query params:
 * - category_id: number (filtrar por categoría)
 * - brand_id: number (filtrar por marca)
 * - search: string (búsqueda en nombre/descripción)
 * - discount: boolean (solo con descuento)
 * - min_price: number
 * - max_price: number
 * - sort: "price_asc" | "price_desc" | "name" | "newest"
 * - limit: number (default 20)
 * - offset: number (default 0)
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { seedProducts, seedProductVariants, seedBrands } from "@/lib/seed-products";
import type { Product, ProductVariant, Brand } from "@/lib/types";

const querySchema = z.object({
  category_id: z.coerce.number().int().positive().optional(),
  brand_id: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  min_price: z.coerce.number().min(0).optional(),
  max_price: z.coerce.number().min(0).optional(),
  sort: z
    .enum(["price_asc", "price_desc", "name", "newest"])
    .default("newest"),
  limit: z.coerce.number().int().positive().max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

type QueryParams = z.infer<typeof querySchema>;

interface ProductWithVariants extends Product {
  variants: ProductVariant[];
  brand?: Brand;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const queryParams = querySchema.parse(
      Object.fromEntries(searchParams.entries())
    );

    // Filtrar productos
    let filtered = seedProducts.filter((product) => {
      if (queryParams.category_id && product.category_id !== queryParams.category_id) {
        return false;
      }

      if (queryParams.brand_id && product.brand_id !== queryParams.brand_id) {
        return false;
      }

      if (queryParams.search) {
        const search = queryParams.search.toLowerCase();
        return (
          product.name.toLowerCase().includes(search) ||
          product.description?.toLowerCase().includes(search)
        );
      }

      return true;
    });

    // Mapear productos con sus variantes y calcular precio mínimo
    let productsWithVariants: ProductWithVariants[] = filtered.map((product) => {
      const variants = seedProductVariants.filter(
        (v) => v.product_id === product.id
      );
      const brand = seedBrands.find((b) => b.id === product.brand_id);
      return {
        ...product,
        variants,
        brand,
      };
    });

    // Filtrar por rango de precio (basado en el precio mínimo de variantes)
    if (queryParams.min_price !== undefined || queryParams.max_price !== undefined) {
      productsWithVariants = productsWithVariants.filter((product) => {
        const minPrice = Math.min(...product.variants.map((v) => v.price));
        const maxPrice = Math.max(...product.variants.map((v) => v.price));

        if (queryParams.min_price && minPrice < queryParams.min_price) {
          return false;
        }
        if (queryParams.max_price && maxPrice > queryParams.max_price) {
          return false;
        }

        return true;
      });
    }

    // Ordenar
    switch (queryParams.sort) {
      case "price_asc":
        productsWithVariants.sort((a, b) => {
          const aPrices = a.variants.map((v) => v.price);
          const bPrices = b.variants.map((v) => v.price);
          const aMin = aPrices.length > 0 ? Math.min(...aPrices) : 0;
          const bMin = bPrices.length > 0 ? Math.min(...bPrices) : 0;
          return aMin - bMin;
        });
        break;

      case "price_desc":
        productsWithVariants.sort((a, b) => {
          const aPrices = a.variants.map((v) => v.price);
          const bPrices = b.variants.map((v) => v.price);
          const aMax = aPrices.length > 0 ? Math.max(...aPrices) : 0;
          const bMax = bPrices.length > 0 ? Math.max(...bPrices) : 0;
          return bMax - aMax;
        });
        break;

      case "name":
        productsWithVariants.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "newest":
      default:
        productsWithVariants.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
    }

    // Paginación
    const total = productsWithVariants.length;
    const paginatedProducts = productsWithVariants.slice(
      queryParams.offset,
      queryParams.offset + queryParams.limit
    );

    return NextResponse.json({
      success: true,
      data: paginatedProducts,
      pagination: {
        total,
        limit: queryParams.limit,
        offset: queryParams.offset,
        hasMore: queryParams.offset + queryParams.limit < total,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid query parameters",
          details: error.errors,
        },
        { status: 400 }
      );
    }

    console.error("GET /api/products error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}
