/**
 * Categorias do cardápio.
 *
 * O cardápio físico do bar tem duas faces (Frente e Verso) com 16 categorias
 * no total. A lista abaixo precisa ser IGUAL à restrição `menu_items_category_check`
 * do banco (ver supabase/migrations) — se uma categoria for criada aqui e não
 * no banco, o Supabase recusará o item.
 */

export type Category =
  | "Chopp" | "Cerveja 600ml" | "Latas/Long Neck" | "Whisky"
  | "Caipirinhas" | "Caipiroscas" | "Caipilé" | "Diversos"
  | "Tira Gosto" | "Pastéis" | "Bolinhos" | "Caldos" | "Domingos"
  | "GIN" | "Destilados" | "Não Alcoólicas";

/** Categorias impressas na FRENTE do cardápio (nesta ordem). */
export const FRONT_CATEGORIES: Category[] = [
  "Chopp", "Cerveja 600ml", "Latas/Long Neck", "Whisky",
  "Diversos", "Caipirinhas", "Caipiroscas", "Caipilé",
];

/** Categorias impressas no VERSO do cardápio (nesta ordem). */
export const BACK_CATEGORIES: Category[] = [
  "Tira Gosto", "Pastéis", "Bolinhos", "Caldos",
  "Domingos", "GIN", "Destilados", "Não Alcoólicas",
];

export const ALL_CATEGORIES: Category[] = [...FRONT_CATEGORIES, ...BACK_CATEGORIES];

/**
 * Título exibido no cardápio quando é diferente do nome em maiúsculas.
 * Categorias que não aparecem aqui usam simplesmente `nome.toUpperCase()`.
 */
const CUSTOM_TITLES: Partial<Record<Category, string>> = {
  "Latas/Long Neck": "LATAS / LONG NECK",
  "Não Alcoólicas": "BEBIDAS NÃO ALCOÓLICAS",
};

export function categoryTitle(category: Category): string {
  return CUSTOM_TITLES[category] ?? category.toUpperCase();
}
