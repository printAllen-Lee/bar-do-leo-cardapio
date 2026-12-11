/**
 * Página /instalar — ensina o cliente a instalar o cardápio como app (PWA).
 * Mostra o botão nativo no Android/Chrome, ou as instruções no iPhone/Android.
 */
import { Link } from "react-router-dom";
import { ArrowLeft, Download, Share, Smartphone, CheckCircle } from "lucide-react";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import logo from "@/assets/logo-bar-do-leo.png";

export default function Instalar() {
  const { canInstall, installed, isIOS, triggerInstall } = usePwaInstall();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-6 py-8">
      <Link to="/" className="self-start mb-8 flex items-center gap-2 text-muted-foreground text-sm">
        <ArrowLeft size={16} /> Voltar
      </Link>

      <img src={logo} alt="Bar do Léo" width={100} height={100} className="mb-4" />
      <h1 className="font-display text-2xl font-bold text-gradient-amber mb-1">Instale o App</h1>
      <p className="text-muted-foreground text-xs text-center mb-8">
        Tenha o cardápio sempre no seu celular, rápido e offline.
      </p>

      {installed ? (
        <div className="text-center space-y-2">
          <CheckCircle size={48} className="text-brasil-green mx-auto" />
          <p className="text-foreground font-semibold">App instalado!</p>
          <p className="text-muted-foreground text-xs">Procure o ícone na sua tela inicial.</p>
        </div>
      ) : canInstall ? (
        <button
          onClick={triggerInstall}
          className="flex items-center gap-3 bg-primary text-primary-foreground font-bold px-8 py-4 rounded-2xl text-base shadow-lg hover:scale-105 active:scale-95 transition-transform"
        >
          <Download size={22} /> Baixar Agora
        </button>
      ) : isIOS ? (
        <div className="glass-card rounded-2xl p-6 max-w-xs space-y-4 text-center">
          <Smartphone size={36} className="text-primary mx-auto" />
          <p className="text-foreground font-semibold text-sm">No iPhone / iPad:</p>
          <div className="space-y-3 text-left">
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">1</span>
              <p className="text-muted-foreground text-xs">Toque em <Share size={14} className="inline text-primary" /> <strong className="text-foreground">Compartilhar</strong> na barra do Safari</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">2</span>
              <p className="text-muted-foreground text-xs">Toque em <strong className="text-foreground">"Adicionar à Tela de Início"</strong></p>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">3</span>
              <p className="text-muted-foreground text-xs">Confirme em <strong className="text-foreground">"Adicionar"</strong></p>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-card rounded-2xl p-6 max-w-xs space-y-4 text-center">
          <Download size={36} className="text-primary mx-auto" />
          <p className="text-foreground font-semibold text-sm">No Android:</p>
          <div className="space-y-3 text-left">
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">1</span>
              <p className="text-muted-foreground text-xs">Toque no menu <strong className="text-foreground">⋮</strong> do Chrome</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">2</span>
              <p className="text-muted-foreground text-xs">Toque em <strong className="text-foreground">"Instalar app"</strong></p>
            </div>
          </div>
        </div>
      )}

      <p className="text-muted-foreground/50 text-[10px] mt-10 text-center">
        Bar do Léo · Cardápio Digital
      </p>
    </div>
  );
}
