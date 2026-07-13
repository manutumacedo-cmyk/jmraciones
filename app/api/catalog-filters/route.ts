/**
 * GET /api/catalog-filters — Categorías y marcas para los filtros del catálogo
 */

import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    const [{ data: categories, error: categoriesError }, { data: brands, error: brandsError }] =
      await Promise.all([
        supabase.from("categories").select("*").order("name"),
        supabase.from("brands").select("*").order("name"),
      ]);

    if (categoriesError || brandsError) {
      throw new Error(
        (categoriesError || brandsError)?.message || "Failed to fetch filters"
      );
    }

    return NextResponse.json({
      success: true,
      data: { categories: categories || [], brands: brands || [] },
    });
  } catch (error) {
    console.error("GET /api/catalog-filters error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch catalog filters" },
      { status: 500 }
    );
  }
}
