/**
 * GET /api/catalog-filters — Categorías y marcas para los filtros del catálogo
 */

import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    const [
      { data: categories, error: categoriesError },
      { data: brands, error: brandsError },
      { data: taggedProducts, error: tagsError },
    ] = await Promise.all([
      supabase.from("categories").select("*").order("name"),
      supabase.from("brands").select("*").order("name"),
      supabase.from("products").select("tags"),
    ]);

    if (categoriesError || brandsError || tagsError) {
      throw new Error(
        (categoriesError || brandsError || tagsError)?.message ||
          "Failed to fetch filters"
      );
    }

    const tags = Array.from(
      new Set((taggedProducts || []).flatMap((p) => p.tags || []))
    ).sort();

    return NextResponse.json({
      success: true,
      data: { categories: categories || [], brands: brands || [], tags },
    });
  } catch (error) {
    console.error("GET /api/catalog-filters error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch catalog filters" },
      { status: 500 }
    );
  }
}
