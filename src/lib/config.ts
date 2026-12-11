/** Informações fixas do bar, usadas em mais de uma tela. */

export const BAR = {
  name: "Bar do Léo",
  slogan: "O Rei Do Chopp de Vinho",
  neighborhood: "Saúde · Salvador · Bahia",
  address: "Rua Goes Calmon, 63 — Saúde, Salvador · BA",
  instagram: "@bardoleo63",
  /** Endereço do site; é o que o QR Code do cardápio aponta. */
  siteUrl: "https://cardapiodoleo.site",
} as const;

/** Limites de validação (devem bater com as regras do banco). */
export const LIMITS = {
  /** Tamanho máximo da foto enviada pelo garçom. */
  photoMaxBytes: 5 * 1024 * 1024,
  feedbackCommentMax: 1000,
  feedbackItemNameMax: 200,
} as const;
