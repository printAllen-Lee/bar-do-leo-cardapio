/**
 * Controla a instalação do app (PWA) na tela inicial do celular.
 *
 * - Android/Chrome: o navegador dispara o evento `beforeinstallprompt`; nós o
 *   guardamos e o disparamos quando o cliente toca em "Baixar".
 * - iPhone/iPad: não existe esse evento; só dá para mostrar as instruções
 *   ("Compartilhar" → "Adicionar à Tela de Início"). Por isso expomos `isIOS`.
 */
import { useState, useEffect } from "react";

/** Evento não padronizado do Chrome (não existe no tipo `Event` do TypeScript). */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

  useEffect(() => {
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault(); // impede o banner automático do navegador
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  /** Abre o diálogo de instalação. Retorna `true` se o cliente aceitou. */
  const triggerInstall = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setDeferredPrompt(null); // o evento só pode ser usado uma vez
    return outcome === "accepted";
  };

  return { canInstall: deferredPrompt !== null, installed, isIOS, triggerInstall };
}
