import { describe, it, expect } from "vitest";
import { productSchema, variantSchema } from "@/lib/admin-utils/schemas";
import { validationMessage, friendlyDbError } from "@/lib/admin-utils/validation";

describe("validationMessage", () => {
  it("nombra los campos del producto como los ve el dueño", () => {
    const result = productSchema.safeParse({ slug: "Mayúsculas!", name: "" });
    expect(result.success).toBe(false);
    if (result.success) return;

    const message = validationMessage(result.error);
    expect(message).toContain("la dirección web");
    expect(message).toContain("el nombre");
    expect(message).not.toContain("Validation failed");
  });

  it("nombra los campos de la ración", () => {
    const result = variantSchema.safeParse({ sku: "SKU-1", name: "Bolsa", price: -5 });
    expect(result.success).toBe(false);
    if (result.success) return;

    expect(validationMessage(result.error)).toContain("el precio de venta");
  });
});

describe("friendlyDbError", () => {
  it("explica el choque de slug en términos del nombre, que es lo único que el dueño edita", () => {
    const message = friendlyDbError(
      'Failed to create product: duplicate key value violates unique constraint "products_slug_key"'
    );
    expect(message).toContain("nombre");
    expect(message).not.toContain("duplicate key");
  });

  it("explica el choque de SKU", () => {
    const message = friendlyDbError(
      'duplicate key value violates unique constraint "product_variants_sku_key"'
    );
    expect(message).toContain("SKU");
  });

  it("deja pasar sin tocar los errores que no sabe traducir", () => {
    expect(friendlyDbError("connection timeout")).toBe("connection timeout");
  });
});
