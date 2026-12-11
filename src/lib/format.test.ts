import { describe, it, expect } from "vitest";
import { formatPrice, parsePrice } from "./format";

describe("formatPrice", () => {
  it("usa vírgula e duas casas decimais", () => {
    expect(formatPrice(14.9)).toBe("14,90");
    expect(formatPrice(8)).toBe("8,00");
    expect(formatPrice(120.5)).toBe("120,50");
  });
});

describe("parsePrice", () => {
  it("aceita vírgula ou ponto", () => {
    expect(parsePrice("14,90")).toBe(14.9);
    expect(parsePrice("14.90")).toBe(14.9);
    expect(parsePrice(" 7 ")).toBe(7);
  });

  it("arredonda para centavos", () => {
    expect(parsePrice("10.999")).toBe(11);
  });

  it("recusa valores inválidos", () => {
    expect(parsePrice("")).toBeNull();
    expect(parsePrice("abc")).toBeNull();
    expect(parsePrice("-5")).toBeNull();
  });
});
