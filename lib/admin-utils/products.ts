/**
 * Productos y variantes ("raciones")
 */

import { supabaseAdmin } from "../supabase";
import type { ProductInput, VariantInput } from "./schemas";

export async function getAdminProducts() {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("products")
    .select("*, brand:brands(*), category:categories(*), variants:product_variants(*)")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch products: ${error.message}`);
  }

  return data;
}

export async function getAdminProduct(id: number) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("products")
    .select("*, brand:brands(*), category:categories(*), variants:product_variants(*)")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(`Failed to fetch product: ${error.message}`);
  }

  return data;
}

export async function createProduct(input: ProductInput) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("products")
    .insert({ ...input, image_url: input.image_url || null })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create product: ${error.message}`);
  }

  return data;
}

export async function updateProduct(id: number, input: Partial<ProductInput>) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("products")
    .update({
      ...input,
      image_url: input.image_url || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update product: ${error.message}`);
  }

  return data;
}

/**
 * Elimina un producto y sus variantes, siempre que no tengan pedidos
 * asociados (en ese caso hay que desactivarlo en lugar de borrarlo).
 */
export async function deleteProduct(id: number) {
  const admin = supabaseAdmin();

  const { data: variants } = await admin
    .from("product_variants")
    .select("id")
    .eq("product_id", id);

  const variantIds = (variants || []).map((v) => v.id);

  if (variantIds.length > 0) {
    const { count } = await admin
      .from("order_items")
      .select("id", { count: "exact", head: true })
      .in("variant_id", variantIds);

    if (count && count > 0) {
      throw new Error(
        "No se puede eliminar: tiene pedidos asociados. Desactivalo en su lugar."
      );
    }

    await admin.from("product_variants").delete().eq("product_id", id);
  }

  const { error } = await admin.from("products").delete().eq("id", id);

  if (error) {
    throw new Error(`Failed to delete product: ${error.message}`);
  }
}

export async function createVariant(productId: number, input: VariantInput) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("product_variants")
    .insert({ ...input, product_id: productId, image_url: input.image_url || null })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create variant: ${error.message}`);
  }

  return data;
}

export async function updateVariant(variantId: number, input: Partial<VariantInput>) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("product_variants")
    .update({
      ...input,
      image_url: input.image_url || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", variantId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update variant: ${error.message}`);
  }

  return data;
}

export async function deleteVariant(variantId: number) {
  const admin = supabaseAdmin();

  const { count } = await admin
    .from("order_items")
    .select("id", { count: "exact", head: true })
    .eq("variant_id", variantId);

  if (count && count > 0) {
    throw new Error(
      "No se puede eliminar: tiene pedidos asociados. Dejala sin stock en su lugar."
    );
  }

  const { error } = await admin.from("product_variants").delete().eq("id", variantId);

  if (error) {
    throw new Error(`Failed to delete variant: ${error.message}`);
  }
}
