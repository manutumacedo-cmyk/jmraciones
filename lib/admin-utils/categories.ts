/**
 * Categorías (Especie) — alta rápida desde el editor de productos y desde
 * el FilterBar del catálogo, edición y borrado inline.
 */

import { supabaseAdmin } from "../supabase";
import type { CategoryInput } from "./schemas";

export async function createCategory(input: CategoryInput) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("categories")
    .insert(input)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create category: ${error.message}`);
  }

  return data;
}

export async function updateCategory(id: number, input: Partial<CategoryInput>) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("categories")
    .update(input)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update category: ${error.message}`);
  }

  return data;
}

/**
 * category_id tiene FK ON DELETE RESTRICT (products.category_id no admite
 * null) — si hay productos usando la categoría, Postgres rechaza el borrado.
 * Se traduce a un mensaje claro en vez de dejar pasar el error crudo de PG.
 */
export async function deleteCategory(id: number) {
  const admin = supabaseAdmin();
  const { error } = await admin.from("categories").delete().eq("id", id);

  if (error) {
    if (error.code === "23503") {
      throw new Error(
        "No se puede eliminar: hay productos usando esta especie/categoría. Reasigná esos productos primero."
      );
    }
    throw new Error(`Failed to delete category: ${error.message}`);
  }
}
