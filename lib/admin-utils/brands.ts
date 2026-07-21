/**
 * Marcas — alta rápida desde el editor de productos y desde el FilterBar
 * del catálogo, edición y borrado inline.
 */

import { supabaseAdmin } from "../supabase";
import type { BrandInput } from "./schemas";

export async function createBrand(input: BrandInput) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("brands")
    .insert(input)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create brand: ${error.message}`);
  }

  return data;
}

export async function updateBrand(id: number, input: Partial<BrandInput>) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("brands")
    .update(input)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update brand: ${error.message}`);
  }

  return data;
}

/**
 * brand_id tiene FK ON DELETE SET NULL — borrar una marca es seguro, los
 * productos asociados quedan sin marca en vez de fallar.
 */
export async function deleteBrand(id: number) {
  const admin = supabaseAdmin();
  const { error } = await admin.from("brands").delete().eq("id", id);

  if (error) {
    throw new Error(`Failed to delete brand: ${error.message}`);
  }
}
