import { describe, it, expect } from "vitest";
import { cn, formatCurrency, formatWhatsapp, generateOrderCode, getSafeRedirect, resolveWhatsapp } from "../utils";

describe("cn", () => {
  it("merges class names and resolves Tailwind conflicts", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("drops falsy values", () => {
    expect(cn("a", false, undefined, null, "b")).toBe("a b");
  });
});

describe("formatCurrency", () => {
  it("formats a whole number as UYU currency", () => {
    expect(formatCurrency(1500)).toContain("1.500");
  });

  it("formats zero", () => {
    expect(formatCurrency(0)).toContain("0");
  });

  it("respects a custom currency", () => {
    expect(formatCurrency(10, "USD")).toContain("10");
  });
});

describe("generateOrderCode", () => {
  it("has the ORD-<timestamp> shape", () => {
    expect(generateOrderCode()).toMatch(/^ORD-\d+$/);
  });
});

describe("getSafeRedirect", () => {
  it("allows a relative internal path", () => {
    expect(getSafeRedirect("/account/settings")).toBe("/account/settings");
  });

  it("falls back to default on null", () => {
    expect(getSafeRedirect(null)).toBe("/catalog");
  });

  it("falls back to a custom default", () => {
    expect(getSafeRedirect(null, "/")).toBe("/");
  });

  it("rejects an absolute external URL (open redirect)", () => {
    expect(getSafeRedirect("https://phishing-site.com")).toBe("/catalog");
  });

  it("rejects a protocol-relative URL (open redirect)", () => {
    expect(getSafeRedirect("//phishing-site.com")).toBe("/catalog");
  });

  it("rejects a path without a leading slash", () => {
    expect(getSafeRedirect("catalog")).toBe("/catalog");
  });
});

describe("formatWhatsapp", () => {
  it("shows a Uruguayan mobile in local format", () => {
    expect(formatWhatsapp("59891420496")).toBe("091 420 496");
  });

  it("leaves other formats untouched", () => {
    expect(formatWhatsapp("5491122334455")).toBe("5491122334455");
  });
});

describe("resolveWhatsapp", () => {
  it("cleans the configured number", () => {
    expect(resolveWhatsapp("+598 99 111 222")).toBe("59899111222");
  });

  it("falls back when missing or incomplete", () => {
    expect(resolveWhatsapp(undefined)).toBe("59891420496");
    expect(resolveWhatsapp("+598xxxxxxxxx")).toBe("59891420496");
  });
});
