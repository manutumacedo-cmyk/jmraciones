import { describe, it, expect } from "vitest";
import { normalizeTag, displayTag, uniqueDisplayTags } from "../tags";

describe("normalizeTag", () => {
  it("agrupa las variantes de mayúsculas del mismo tag", () => {
    expect(normalizeTag("Perro")).toBe(normalizeTag("perro"));
    expect(normalizeTag("  PERRO  ")).toBe("perro");
  });

  it("agrupa singular y plural", () => {
    expect(normalizeTag("Perros")).toBe(normalizeTag("perro"));
    expect(normalizeTag("Castrados")).toBe(normalizeTag("Castrado"));
    expect(normalizeTag("Gatos")).toBe("gato");
  });

  it("no le come la s a las palabras cortas", () => {
    expect(normalizeTag("mas")).toBe("mas");
  });

  it("tolera el string vacío", () => {
    expect(normalizeTag("   ")).toBe("");
  });
});

describe("displayTag", () => {
  it("muestra el tag capitalizado y en singular", () => {
    expect(displayTag("perros")).toBe("Perro");
    expect(displayTag("CACHORRO")).toBe("Cachorro");
  });
});

describe("uniqueDisplayTags", () => {
  it("deduplica variantes y ordena alfabéticamente", () => {
    expect(
      uniqueDisplayTags(["Perros", "perro", "Gato", "Gatos", "Cachorro", "cachorro"])
    ).toEqual(["Cachorro", "Gato", "Perro"]);
  });

  it("descarta tags vacíos", () => {
    expect(uniqueDisplayTags(["", "  ", "Adulto"])).toEqual(["Adulto"]);
  });
});
