/**
 * Uma face do cardápio (Frente ou Verso).
 *
 * Recebe a lista completa de itens e só mostra as categorias da sua face.
 * Reproduz o visual de um cardápio físico: cantos verde/amarelo, itens com
 * pontilhado até o preço e a lupa ao segurar o dedo.
 */
import { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import type { MenuItem } from "@/context/MenuContext";
import { categoryTitle, type Category } from "@/lib/categories";
import { BAR } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import { useMagnifier } from "@/hooks/useMagnifier";
import MagnifierLens from "./MagnifierLens";

interface Props {
  items: MenuItem[];
  /** Categorias que aparecem nesta face, na ordem de exibição. */
  categories: Category[];
  pageLabel: string;
  /** Mostra o QR Code de compartilhamento (só na Frente). */
  showQRCode?: boolean;
}

/** Os quatro cantos decorativos em degradê verde → amarelo. */
function CornerAccents() {
  return (
    <>
      <div className="absolute top-0 left-0 w-24 h-24 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brasil-green to-brasil-yellow" />
        <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-brasil-green to-brasil-yellow" />
      </div>
      <div className="absolute top-0 right-0 w-24 h-24 overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-2 bg-gradient-to-l from-brasil-green to-brasil-yellow" />
        <div className="absolute top-0 right-0 w-2 h-full bg-gradient-to-b from-brasil-yellow to-brasil-green" />
      </div>
      <div className="absolute bottom-0 left-0 w-24 h-24 overflow-hidden">
        <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-brasil-yellow to-brasil-green" />
        <div className="absolute bottom-0 left-0 w-2 h-full bg-gradient-to-t from-brasil-green to-brasil-yellow" />
      </div>
      <div className="absolute bottom-0 right-0 w-24 h-24 overflow-hidden">
        <div className="absolute bottom-0 right-0 w-full h-2 bg-gradient-to-l from-brasil-yellow to-brasil-green" />
        <div className="absolute bottom-0 right-0 w-2 h-full bg-gradient-to-t from-brasil-yellow to-brasil-green" />
      </div>
    </>
  );
}

/** Uma linha do cardápio: "Nome ........ 14,90". Item em falta aparece riscado. */
function MenuRow({ item }: { item: MenuItem }) {
  const out = !item.available;
  return (
    <div className="flex justify-between items-baseline px-1">
      <span
        className={`text-[13px] font-medium leading-relaxed ${
          out ? "text-red-600 line-through decoration-red-600/70" : "text-menu-dark"
        }`}
      >
        {item.name}
        {out && (
          <span className="ml-1.5 text-[9px] font-bold no-underline tracking-wider align-middle bg-red-600 text-white px-1.5 py-0.5 rounded">
            FALTOU
          </span>
        )}
      </span>
      {/* Pontilhado entre o nome e o preço */}
      <span
        className={`flex-1 mx-2 border-b border-dotted min-w-[20px] translate-y-[-3px] ${
          out ? "border-red-600/30" : "border-menu-dark/20"
        }`}
      />
      <span
        className={`text-[13px] font-bold tabular-nums whitespace-nowrap ${
          out ? "text-red-600/70 line-through" : "text-menu-dark"
        }`}
      >
        {formatPrice(item.price)}
      </span>
    </div>
  );
}

export default function MenuPage({ items, categories, pageLabel, showQRCode }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { mag, onStart, onMove, onEnd } = useMagnifier(containerRef);

  return (
    <div className="min-w-full w-full snap-center flex-shrink-0 bg-menu-white">
      <div
        ref={containerRef}
        className="relative bg-menu-white min-h-screen p-5 overflow-hidden select-none"
        onTouchStart={onStart}
        onTouchMove={onMove}
        onTouchEnd={onEnd}
        onMouseDown={onStart}
        onMouseMove={onMove}
        onMouseUp={onEnd}
        onMouseLeave={onEnd}
        // Durante a lupa, o toque não pode rolar a página.
        style={{ touchAction: mag.active ? "none" : "auto" }}
      >
        <CornerAccents />

        {/* Barras laterais e bolas de futebol decorativas */}
        <div className="absolute top-28 left-0 w-1 h-[calc(100%-14rem)] bg-gradient-to-b from-brasil-green/30 via-brasil-yellow/30 to-brasil-green/30" />
        <div className="absolute top-28 right-0 w-1 h-[calc(100%-14rem)] bg-gradient-to-b from-brasil-yellow/30 via-brasil-green/30 to-brasil-yellow/30" />
        <div className="absolute top-8 right-6 text-lg animate-float opacity-40">⚽</div>
        <div className="absolute bottom-10 left-4 text-sm animate-sway opacity-30" style={{ animationDelay: "1s" }}>⚽</div>

        <p className="text-center text-[10px] font-medium tracking-[0.3em] uppercase text-brasil-green/60 mt-6 mb-4">
          {pageLabel}
        </p>

        {/* Categorias e seus itens */}
        <div className="space-y-5 pb-6">
          {categories.map((category) => {
            const categoryItems = items.filter((i) => i.category === category);
            if (categoryItems.length === 0) return null; // categoria vazia não aparece

            return (
              <div key={category}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-brasil-green/40 to-brasil-yellow/40" />
                  <h2 className="text-sm font-bold italic text-brasil-green tracking-wide whitespace-nowrap">
                    {categoryTitle(category)}
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent via-brasil-green/40 to-brasil-yellow/40" />
                </div>
                <div className="space-y-1">
                  {categoryItems.map((item) => (
                    <MenuRow key={item.id} item={item} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {showQRCode && (
          <div className="mt-6 mb-4 text-center space-y-2">
            <div className="h-px bg-gradient-to-r from-transparent via-brasil-green/30 to-transparent mb-4" />
            <h3 className="text-menu-dark font-display text-sm font-bold">Gostou? Compartilhe nosso cardápio!</h3>
            <p className="text-menu-dark/50 text-[10px]">Aponte a câmera do celular para o QR Code abaixo</p>
            <div className="inline-block bg-menu-white rounded-xl shadow-sm p-3 border border-brasil-green/10 mt-2">
              <QRCodeSVG
                value={BAR.siteUrl}
                size={110}
                bgColor="hsl(40, 20%, 97%)"
                fgColor="hsl(145, 63%, 32%)"
                level="M"
              />
            </div>
            <p className="text-brasil-green text-[9px] font-semibold tracking-wide">📸 {BAR.instagram}</p>
          </div>
        )}

        <MagnifierLens active={mag.active} x={mag.x} y={mag.y} containerRef={containerRef} />
      </div>
    </div>
  );
}
