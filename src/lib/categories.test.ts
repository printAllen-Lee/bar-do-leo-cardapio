import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { ALL_CATEGORIES, BACK_CATEGORIES, FRONT_CATEGORIES, categoryTitle } from "./categories";

describe("categorias do cardápio físico", () => {
  it("são 16: 8 na frente e 8 no verso, sem repetição", () => {
    expect(FRONT_CATEGORIES).toHaveLength(8);
    expect(BACK_CATEGORIES).toHaveLength(8);
    expect(new Set(ALL_CATEGORIES).size).toBe(16);
  });

  it("mantêm a ordem do cardápio impresso", () => {
    expect(FRONT_CATEGORIES[0]).toBe("Chopp");
    expect(BACK_CATEGORIES[BACK_CATEGORIES.length - 1]).toBe("Não Alcoólicas");
  });

  it("geram o título exibido", () => {
    expect(categoryTitle("Chopp")).toBe("CHOPP");
    expect(categoryTitle("Latas/Long Neck")).toBe("LATAS / LONG NECK");
    expect(categoryTitle("Não Alcoólicas")).toBe("BEBIDAS NÃO ALCOÓLICAS");
  });

  it("são exatamente as aceitas pela regra do banco (última migration)", () => {
    const dir = "supabase/migrations";
    const lastWithCheck = readdirSync(dir)
      .sort()
      .map((file) => readFileSync(`${dir}/${file}`, "utf8"))
      .filter((sql) => sql.includes("ADD CONSTRAINT menu_items_category_check"))
      .pop()!;

    const list = lastWithCheck.match(/ARRAY\[([^\]]+)\]/)![1];
    const dbCategories = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]);
    expect([...dbCategories].sort()).toEqual([...ALL_CATEGORIES].sort());
  });
});
