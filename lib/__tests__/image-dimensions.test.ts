import { describe, it, expect } from "vitest";
import { describeImageRequirement } from "../image-dimensions";

describe("describeImageRequirement", () => {
  it("describes a square minimum size requirement", () => {
    expect(describeImageRequirement(1, 800, 800)).toBe(
      "imagen cuadrada (1:1), mínimo 800×800px"
    );
  });

  it("describes a known wide aspect ratio without a minimum size", () => {
    expect(describeImageRequirement(21 / 9)).toBe("imagen panorámica (21:9)");
  });

  it("falls back to a decimal ratio for an unlisted aspect ratio", () => {
    expect(describeImageRequirement(1.61803)).toBe("imagen proporción 1.62:1");
  });

  it("returns an empty string when nothing is required", () => {
    expect(describeImageRequirement()).toBe("");
  });
});
