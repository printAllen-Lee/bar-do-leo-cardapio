/**
 * Lógica da "lupa" do cardápio.
 *
 * Como funciona para o cliente: ao pressionar e segurar o dedo (ou o mouse)
 * por 250 ms sobre o cardápio, uma lente circular aparece e acompanha o dedo.
 * Enquanto a lupa está ativa, a rolagem da página fica travada.
 *
 * Este hook só controla ESTADO e EVENTOS (posição e ativo/inativo).
 * O desenho da lente fica em `components/menu/MagnifierLens.tsx`.
 */
import { useState, useCallback, useRef, useEffect, type RefObject, type TouchEvent, type MouseEvent } from "react";

/** Tempo que o dedo precisa ficar parado para a lupa abrir. */
const HOLD_DELAY_MS = 250;

interface MagnifierState {
  active: boolean;
  x: number; // posição relativa ao container (em px)
  y: number;
}

type PointerEvent = TouchEvent | MouseEvent;

export function useMagnifier(containerRef: RefObject<HTMLElement | null>) {
  const [mag, setMag] = useState<MagnifierState>({ active: false, x: 0, y: 0 });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Espelho de `mag.active` que pode ser lido dentro dos handlers sem re-render.
  const activeRef = useRef(false);

  /** Posição do dedo/mouse relativa ao canto superior esquerdo do container. */
  const getPosition = useCallback(
    (e: PointerEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };

      const point = "touches" in e ? e.touches[0] : e;
      if (!point) return { x: 0, y: 0 };
      return { x: point.clientX - rect.left, y: point.clientY - rect.top };
    },
    [containerRef],
  );

  // Trava a rolagem da página inteira enquanto a lupa está aberta.
  useEffect(() => {
    if (!mag.active) return;

    const blockScroll = (e: globalThis.TouchEvent) => e.preventDefault();
    document.addEventListener("touchmove", blockScroll, { passive: false });
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.removeEventListener("touchmove", blockScroll);
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [mag.active]);

  // Garante que o temporizador não dispare depois que o componente sai da tela.
  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  /** Dedo encostou: agenda a abertura da lupa. */
  const onStart = useCallback(
    (e: PointerEvent) => {
      const position = getPosition(e);
      timerRef.current = setTimeout(() => {
        activeRef.current = true;
        setMag({ active: true, ...position });
      }, HOLD_DELAY_MS);
    },
    [getPosition],
  );

  /** Dedo moveu: se a lupa ainda não abriu, cancela (era só uma rolagem). */
  const onMove = useCallback(
    (e: PointerEvent) => {
      if (!activeRef.current) {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        return;
      }
      setMag({ active: true, ...getPosition(e) });
    },
    [getPosition],
  );

  /** Dedo saiu: fecha a lupa. */
  const onEnd = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    activeRef.current = false;
    setMag({ active: false, x: 0, y: 0 });
  }, []);

  return { mag, onStart, onMove, onEnd };
}
