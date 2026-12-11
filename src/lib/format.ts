/**
 * Formata um preço para o padrão brasileiro, sem o símbolo da moeda.
 * Exemplo: 14.9 → "14,90"
 */
export function formatPrice(value: number): string {
  return value.toFixed(2).replace(".", ",");
}

/**
 * Converte o texto digitado no campo de preço em número.
 * Aceita vírgula ou ponto ("14,90" ou "14.90").
 * Retorna `null` se o valor não for um preço válido (vazio, texto ou negativo).
 */
export function parsePrice(text: string): number | null {
  const value = Number(text.trim().replace(",", "."));
  if (text.trim() === "" || !Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100) / 100;
}
