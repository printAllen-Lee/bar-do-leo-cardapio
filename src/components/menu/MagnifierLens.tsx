/**
 * Lente circular da lupa.
 *
 * Técnica: clonamos o HTML do cardápio, ampliamos o clone com `transform: scale`
 * e o posicionamos dentro de um círculo de modo que o ponto sob o dedo fique no
 * centro. É simples e mantém o texto nítido (não é uma imagem).
 *
 * O estado (ativa? onde está o dedo?) vem de `hooks/useMagnifier.ts`.
 */
import { motion, AnimatePresence } from "framer-motion";
import type { RefObject } from "react";

interface Props {
  active: boolean;
  /** Posição do dedo relativa ao container (px). */
  x: number;
  y: number;
  /** Elemento do cardápio que será copiado e ampliado. */
  containerRef: RefObject<HTMLElement | null>;
  /** Aumento da lente — 2,5x é o valor definido pelo dono. */
  scale?: number;
  /** Diâmetro da lente em px. */
  size?: number;
}

/** A lente sobe um pouco para o dedo não cobrir o que está sendo ampliado. */
const LENS_OFFSET_ABOVE_FINGER = 90;

export default function MagnifierLens({ active, x, y, containerRef, scale = 2.5, size = 150 }: Props) {
  const half = size / 2;
  const source = containerRef.current;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.12 }}
          className="pointer-events-none absolute z-50 rounded-full overflow-hidden"
          style={{
            width: size,
            height: size,
            left: x - half,
            top: y - half - LENS_OFFSET_ABOVE_FINGER,
            boxShadow: "0 0 0 3px hsl(var(--menu-red)), 0 6px 24px rgba(0,0,0,0.5)",
          }}
        >
          <div className="relative overflow-hidden" style={{ width: size, height: size }}>
            {/* Camada ampliada: deslocada para que o ponto (x, y) fique no centro da lente. */}
            <div
              style={{
                position: "absolute",
                width: source?.scrollWidth ?? 0,
                height: source?.scrollHeight ?? 0,
                transform: `scale(${scale})`,
                transformOrigin: "0 0",
                left: -(x + (source?.scrollLeft ?? 0)) * scale + half,
                top: -(y + (source?.scrollTop ?? 0)) * scale + half,
                pointerEvents: "none",
              }}
              ref={(layer) => {
                // Copia o cardápio só uma vez (quando a camada ainda está vazia).
                if (!layer || !source || layer.childNodes.length > 0) return;
                const copy = source.cloneNode(true) as HTMLElement;
                copy.style.position = "static";
                copy.style.width = `${source.scrollWidth}px`;
                copy.style.height = `${source.scrollHeight}px`;
                copy.style.minWidth = `${source.scrollWidth}px`;
                copy.style.margin = "0";
                copy.style.pointerEvents = "none";
                layer.appendChild(copy);
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
