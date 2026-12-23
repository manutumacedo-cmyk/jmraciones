/**
 * Validación y precio de los productos de un pedido. Lo usan los dos caminos
 * de compra (WhatsApp y transferencia), para que ambos cobren exactamente lo
 * mismo. El precio SIEMPRE sale de la base: lo que manda el navegador se ignora.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "./database.types";
import { getDiscountedPrice } from "./pricing";

const MAX_LINES = 50;
const MAX_QUANTITY = 999;

const itemsSchema = z
  .array(
    z.object({
      variant_id: z.number().int().positive(),
      quantity: z.number().int().positive().max(MAX_QUANTITY),
    })
  )
  .min(1)
  .max(MAX_LINES);

/** Error con un mensaje pensado para mostrarle al cliente. */
export class OrderError extends Error {}

export interface RequestedItem {
  variant_id: number;
  quantity: number;
}

export interface PricedItem {
  variant_id: number;
  quantity: number;
  unit_price: number;
  total: number;
  label: string;
}

/**
 * Valida lo que mandó el navegador y junta renglones repetidos: si no, dos
 * renglones del mismo producto pasarían por separado el control de stock.
 */
export function parseOrderItems(raw: unknown): RequestedItem[] {
  const parsed = itemsSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OrderError("El carrito está vacío o tiene cantidades inválidas.");
  }
  const quantities = new Map<number, number>();
  for (const item of parsed.data) {
    quantities.set(
      item.variant_id,
      (quantities.get(item.variant_id) ?? 0) + item.quantity
    );
  }
  return [...quantities].map(([variant_id, quantity]) => ({ variant_id, quantity }));
}

export async function priceOrderItems(
  db: SupabaseClient<Database>,
  items: RequestedItem[]
): Promise<{ items: PricedItem[]; subtotal: number }> {
  const { data: variants, error } = await db
    .from("product_variants")
    .select("id, name, price, stock, products(name, discount_percent, is_active)")
    .in(
      "id",
      items.map((item) => item.variant_id)
    );

  if (error) {
    throw new Error(`Failed to fetch variants: ${error.message}`);
  }

  const priced = items.map((item) => {
    const variant = variants?.find((v) => v.id === item.variant_id);
    const product = variant?.products;

    if (!variant || !product?.is_active || !(variant.price > 0)) {
      throw new OrderError(
        "Un producto de tu carrito ya no está disponible. Sacalo y probá de nuevo."
      );
    }

    const label = [product.name, variant.name].filter(Boolean).join(" - ");
    const stock = variant.stock ?? 0;
    if (stock < item.quantity) {
      throw new OrderError(
        stock > 0
          ? `De "${label}" quedan ${stock}. Cambiá la cantidad y probá de nuevo.`
          : `"${label}" está sin stock.`
      );
    }

    const unit_price = getDiscountedPrice(variant.price, product.discount_percent);
    return { ...item, unit_price, total: unit_price * item.quantity, label };
  });

  return {
    items: priced,
    subtotal: priced.reduce((sum, item) => sum + item.total, 0),
  };
}
