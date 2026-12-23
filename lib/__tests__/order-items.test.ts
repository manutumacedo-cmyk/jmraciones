import { describe, it, expect } from "vitest";
import { OrderError, parseOrderItems, priceOrderItems } from "../order-items";

function fakeDb(rows: unknown[]) {
  return {
    from: () => ({ select: () => ({ in: async () => ({ data: rows, error: null }) }) }),
  } as never;
}

const variant = {
  id: 1,
  name: "Bolsa 15kg",
  price: 1000,
  stock: 5,
  products: { name: "Frost", discount_percent: 10, is_active: true },
};

describe("parseOrderItems", () => {
  it("rejects empty, negative, fractional and non-numeric quantities", () => {
    for (const raw of [
      undefined,
      [],
      [{ variant_id: 1, quantity: 0 }],
      [{ variant_id: 1, quantity: -5 }],
      [{ variant_id: 1, quantity: 0.01 }],
      [{ variant_id: 1, quantity: "2" }],
    ]) {
      expect(() => parseOrderItems(raw)).toThrow(OrderError);
    }
  });

  it("merges repeated lines and drops the price sent by the browser", () => {
    expect(
      parseOrderItems([
        { variant_id: 1, quantity: 3, price: 1 },
        { variant_id: 1, quantity: 4, price: 1 },
      ])
    ).toEqual([{ variant_id: 1, quantity: 7 }]);
  });
});

describe("priceOrderItems", () => {
  it("charges the database price with the product discount", async () => {
    const result = await priceOrderItems(fakeDb([variant]), [{ variant_id: 1, quantity: 2 }]);
    expect(result.subtotal).toBe(1800);
    expect(result.items[0].label).toBe("Frost - Bolsa 15kg");
  });

  it("rejects more units than the stock", async () => {
    await expect(
      priceOrderItems(fakeDb([variant]), [{ variant_id: 1, quantity: 6 }])
    ).rejects.toThrow("quedan 5");
  });

  it("rejects unpublished, missing and zero-price products", async () => {
    const hidden = { ...variant, products: { ...variant.products, is_active: false } };
    for (const rows of [[hidden], [], [{ ...variant, products: null }], [{ ...variant, price: 0 }]]) {
      await expect(
        priceOrderItems(fakeDb(rows), [{ variant_id: 1, quantity: 1 }])
      ).rejects.toThrow("no está disponible");
    }
  });
});
