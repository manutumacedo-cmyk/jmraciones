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
 * - tag: string (filtrar por tag exacto)
 * - featured: boolean (solo productos destacados para la home)
 * - sort: "price_asc" | "price_desc" | "name" | "newest"
 * - limit: number (default 20)
 * - offset: number (default 0)
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { PUBLIC_VARIANT_COLUMNS, sortVariants } from "@/lib/public-columns";
import { normalizeTag } from "@/lib/tags";
import type { Product, ProductVariant, Brand } from "@/lib/types";

const querySchema = z.object({
  category_id: z.coerce.number().int().positive().optional(),
  brand_id: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  min_price: z.coerce.number().min(0).optional(),
  max_price: z.coerce.number().min(0).optional(),
  tag: z.string().optional(),
  discount: z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
  sort: z
    .enum(["price_asc", "price_desc", "name", "newest"])
    .default("newest"),
  limit: z.coerce.number().int().positive().max(500).default(20),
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

    // Obtener productos activos con sus variantes y marca desde Supabase
    let dbQuery = supabase
      .from("products")
      .select(
        `*, brand:brands(*), variants:product_variants(${PUBLIC_VARIANT_COLUMNS})`
      )
      .eq("is_active", true);

    if (queryParams.category_id) {
      dbQuery = dbQuery.eq("category_id", queryParams.category_id);
    }

    if (queryParams.brand_id) {
      dbQuery = dbQuery.eq("brand_id", queryParams.brand_id);
    }

    // El tag se filtra más abajo en JS: contains() de Postgres es sensible a
    // mayúsculas, y los tags cargados a mano mezclan "Perro" con "perro".

    if (queryParams.featured) {
      dbQuery = dbQuery.eq("is_featured", true);
    }

    if (queryParams.discount) {
      dbQuery = dbQuery.gt("discount_percent", 0);
    }

    if (queryParams.search) {
      // Los signos , ( ) " \\ % * tienen significado en el filtro de Supabase:
      // sin sacarlos, buscar "15,5 kg" rompía el catálogo.
      const term = queryParams.search
        .replace(/,/g, "_") // "_" = cualquier letra: "7,5" encuentra "7.5" y "7,5"
        .replace(/[()"\\%*]/g, " ")
        .trim();
      if (term) {
        dbQuery = dbQuery.or(`name.ilike.%${term}%,description.ilike.%${term}%`);
      }
    }

    const { data: dbProducts, error: dbError } = await dbQuery;

    if (dbError) {
      throw new Error(`Failed to fetch products: ${dbError.message}`);
    }

    let productsWithVariants: ProductWithVariants[] = (
      (dbProducts || []) as unknown as ProductWithVariants[]
    )
      .filter((product) => product.variants.length > 0)
      .map((product) => ({ ...product, variants: sortVariants(product.variants) }));

    if (queryParams.tag) {
      const wanted = normalizeTag(queryParams.tag);
      productsWithVariants = productsWithVariants.filter((product) =>
        (product.tags || []).some((t) => normalizeTag(t) === wanted)
      );
    }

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
        // Ordena por el precio mínimo igual que price_asc: es el que muestra
        // la card ("desde $X"), así el listado se ve efectivamente ordenado.
        productsWithVariants.sort((a, b) => {
          const aPrices = a.variants.map((v) => v.price);
          const bPrices = b.variants.map((v) => v.price);
          const aMin = aPrices.length > 0 ? Math.min(...aPrices) : 0;
          const bMin = bPrices.length > 0 ? Math.min(...bPrices) : 0;
          return bMin - aMin;
        });
        break;

      case "name":
        productsWithVariants.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "newest":
      default:
        // Respeta la posición manual definida en el admin; a igual posición,
        // los más nuevos primero.
        productsWithVariants.sort((a, b) => {
          const orderDiff = (a.sort_order ?? 0) - (b.sort_order ?? 0);
          if (orderDiff !== 0) return orderDiff;
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        });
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
