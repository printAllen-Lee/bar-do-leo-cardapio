/**
 * Página /promocoes — exibe a arte da promoção vigente (com o QR Code do
 * cliente). Para trocar a promoção, substitua a imagem em src/assets e o
 * `alt` abaixo. A imagem usa `object-contain` para não cortar o QR Code.
 */
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import logo from "@/assets/logo-bar-do-leo.png";
import promoBrahma from "@/assets/promo-brahma-chopp.jpg";

export default function Promocoes() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-4 py-8">
      {/* Cabeçalho */}
      <Link to="/" className="self-start mb-6 flex items-center gap-2 text-brasil-green text-sm font-medium">
        <ArrowLeft size={16} />
        Voltar
      </Link>
      <img src={logo} alt="Bar do Léo" width={80} height={80} className="mb-3" />
      <h1 className="text-brasil-yellow font-display text-2xl font-bold mb-1">
        🍻 Promoção do Dia
      </h1>
      <p className="text-muted-foreground text-xs text-center mb-6">
        Escaneie o QR Code abaixo para participar!
      </p>

      {/* Arte da promoção — largura total e sem cortes, para o QR Code ser lido */}
      <div className="w-full max-w-sm rounded-2xl overflow-hidden shadow-lg border border-brasil-yellow/30">
        <img
          src={promoBrahma}
          alt="Promoção Brahma — Comprou 3 Chopps, Ganhou +1 — Escaneie o QR Code"
          className="w-full object-contain bg-white"
        />
      </div>

      <p className="mt-4 text-white/60 text-[11px] text-center max-w-sm">
        Peça ao garçom para mostrar esta imagem. Escaneie o QR Code com a câmera do celular para participar da promoção.
      </p>

      {/* Link discreto para a Área do Garçom */}
      <Link
        to="/validacao"
        className="mt-8 mb-4 text-muted-foreground/40 text-[10px] hover:text-muted-foreground/60 transition-colors"
      >
        validação
      </Link>
    </div>
  );
}
