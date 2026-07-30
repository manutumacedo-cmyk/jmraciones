import { describe, it, expect } from "vitest";
import { describeAspectRatio, coverCrop } from "../image-dimensions";

describe("describeAspectRatio", () => {
  it("describes a square ratio", () => {
    expect(describeAspectRatio(1)).toBe("cuadrada (1:1)");
  });

  it("describes a known wide aspect ratio", () => {
    expect(describeAspectRatio(21 / 9)).toBe("panorámica (21:9)");
  });

  it("falls back to a decimal ratio for an unlisted aspect ratio", () => {
    expect(describeAspectRatio(1.61803)).toBe("proporción 1.62:1");
  });
});

describe("coverCrop", () => {
  it("trims the sides of an image wider than the target", () => {
    // 2000×1000 (2:1) recortada a 1:1 → cuadrado de 1000 centrado
    expect(coverCrop(2000, 1000, 1)).toEqual({
      sx: 500,
      sy: 0,
      sw: 1000,
      sh: 1000,
    });
  });

  it("trims the top and bottom of an image taller than the target", () => {
    // 1000×2000 (1:2) recortada a 1:1 → cuadrado de 1000 centrado
    expect(coverCrop(1000, 2000, 1)).toEqual({
      sx: 0,
      sy: 500,
      sw: 1000,
      sh: 1000,
    });
  });

  it("leaves an image that already matches the target untouched", () => {
    expect(coverCrop(1600, 900, 16 / 9)).toEqual({
      sx: 0,
      sy: 0,
      sw: 1600,
      sh: 900,
    });
  });

  it("crops a portrait photo to a wide banner slot", () => {
    // 1200×1600 recortada a 3:1 → alto 400 centrado verticalmente
    expect(coverCrop(1200, 1600, 3)).toEqual({
      sx: 0,
      sy: 600,
      sw: 1200,
      sh: 400,
    });
  });
});
