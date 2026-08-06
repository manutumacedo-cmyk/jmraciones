import { describe, it, expect } from "vitest";
import { buildSku, uniqueProductSlug } from "../product-form";

describe("uniqueProductSlug", () => {
  it("deriva el slug del nombre", () => {
    expect(uniqueProductSlug("Ración Perro Adulto", [])).toBe("racion-perro-adulto");
  });

  it("numera cuando el slug ya existe", () => {
    expect(uniqueProductSlug("Ración Perro", ["racion-perro"])).toBe("racion-perro-2");
    expect(uniqueProductSlug("Ración Perro", ["racion-perro", "racion-perro-2"])).toBe(
      "racion-perro-3"
    );
  });

  it("no supera los 100 caracteres del campo slug", () => {
    const long = "a".repeat(150);
    expect(uniqueProductSlug(long, []).length).toBeLessThanOrEqual(100);
    expect(uniqueProductSlug(long, ["a".repeat(100)]).length).toBeLessThanOrEqual(100);
  });

  it("cae en un slug genérico si el nombre no tiene caracteres usables", () => {
    expect(uniqueProductSlug("!!!", [])).toBe("producto");
  });
});

describe("buildSku", () => {
  it("combina producto y presentación en mayúsculas", () => {
    expect(buildSku("racion-perro", "Bolsa 15 kg")).toBe("RACION-PERRO-BOLSA-15-KG");
  });

  it("no supera los 50 caracteres del campo sku", () => {
    expect(buildSku("a".repeat(80), "Bolsa 15 kg").length).toBeLessThanOrEqual(50);
  });

  it("conserva la presentación cuando el nombre del producto es largo", () => {
    // Dos raciones del mismo producto no pueden quedar con el mismo SKU.
    const a = buildSku("a".repeat(80), "Bolsa 15 kg");
    const b = buildSku("a".repeat(80), "Bolsa 22 kg");
    expect(a).not.toBe(b);
  });
});
