/**
 * Banners promocionales (landing)
 */

import { supabaseAdmin } from "../supabase";
import type { BannerInput } from "./schemas";

export async function getBanners() {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("banners")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch banners: ${error.message}`);
  }

  return data;
}

export async function createBanner(input: BannerInput) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("banners")
    .insert({ ...input, link_url: input.link_url || null })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create banner: ${error.message}`);
  }

  return data;
}

export async function updateBanner(id: number, input: Partial<BannerInput>) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("banners")
    .update({
      ...input,
      link_url: input.link_url || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update banner: ${error.message}`);
  }

  return data;
}

export async function deleteBanner(id: number) {
  const admin = supabaseAdmin();
  const { error } = await admin.from("banners").delete().eq("id", id);

  if (error) {
    throw new Error(`Failed to delete banner: ${error.message}`);
  }
}
