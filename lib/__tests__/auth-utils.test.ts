import { describe, it, expect } from "vitest";
import { isValidEmail } from "../auth-utils";

describe("isValidEmail", () => {
  it("accepts a well-formed email", () => {
    expect(isValidEmail("user@jmraciones.com")).toBe(true);
  });

  it("rejects a string without @", () => {
    expect(isValidEmail("not-an-email")).toBe(false);
  });

  it("rejects a string without a domain", () => {
    expect(isValidEmail("user@")).toBe(false);
  });

  it("rejects a string with spaces", () => {
    expect(isValidEmail("user name@jmraciones.com")).toBe(false);
  });
});
