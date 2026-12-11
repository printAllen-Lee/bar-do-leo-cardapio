/**
 * Página inicial "/" — o cardápio que o cliente vê.
 *
 * Fluxo:
 *  1. Tela de boas-vindas (logo + botões "Ver Cardápio", "Promoções", "Baixar App");
 *  2. Cardápio com duas páginas deslizantes: Frente e Verso.
 */
import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Tag, Download } from "lucide-react";
import FeedbackWidget from "@/components/FeedbackWidget";
import FaltouHojeWidget from "@/components/FaltouHojeWidget";
import { useMenu } from "@/context/MenuContext";
import { FRONT_CATEGORIES, BACK_CATEGORIES } from "@/lib/categories";
import { BAR } from "@/lib/config";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import logo from "@/assets/logo-bar-do-leo.png";
import MenuPage from "@/components/menu/MenuPage";

export default function Index() {
  const { items, loading, loadError } = useMenu();
  const [showWelcome, setShowWelcome] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { canInstall, triggerInstall } = usePwaInstall();

  /** "Baixar App": instala direto se o navegador permitir; senão mostra as instruções. */
  const handleDownload = async () => {
    if (canInstall) {
      await triggerInstall();
    } else {
      navigate("/instalar");
    }
  };

  /** Descobre qual página (0 = Frente, 1 = Verso) está visível, para destacar o botão. */
  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    setCurrentPage(Math.round(scrollLeft / clientWidth));
  };

  if (showWelcome) {
    return (
      <motion.div
        className="flex flex-col items-center justify-center min-h-screen bg-background px-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <motion.img
          src={logo}
          alt={BAR.name}
          width={220}
          height={220}
          className="mb-6"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        />
        <motion.p
          className="text-muted-foreground text-center text-sm mb-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          {BAR.neighborhood}
        </motion.p>
        <motion.p
          className="text-muted-foreground text-center text-xs mb-8 italic"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          "{BAR.slogan}"
        </motion.p>
        {/* Botões empilhados */}
        <div className="flex flex-col items-center gap-3">
          <motion.button
            onClick={() => setShowWelcome(false)}
            className="bg-brasil-green text-white font-semibold px-8 py-3 rounded-lg text-sm w-full"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            whileTap={{ scale: 0.95 }}
          >
            Ver Cardápio
          </motion.button>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5 }}
          >
            <Link
              to="/promocoes"
              className="inline-flex items-center gap-2 border-2 border-brasil-yellow text-brasil-yellow font-semibold px-8 py-3 rounded-lg text-sm hover:bg-brasil-yellow/10 transition-colors"
            >
              <Tag size={16} />
              Promoções do Dia
            </Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8 }}
          >
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 text-muted-foreground text-xs hover:text-foreground transition-colors"
            >
              <Download size={14} />
              Baixar App
            </button>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-muted-foreground text-sm">Carregando cardápio...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background gap-3 px-6 text-center">
        <p className="text-muted-foreground text-sm">Não foi possível carregar o cardápio agora.</p>
        <button onClick={() => window.location.reload()} className="text-primary text-sm underline">
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-menu-dark relative">
      {/* Cabeçalho fixo com os botões Frente / Verso */}
      <div className="sticky top-0 z-30 bg-menu-white border-b-2 border-brasil-green px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={logo} alt={BAR.name} width={36} height={36} className="rounded-full" />
          <div>
            <h1 className="text-menu-dark font-bold text-base leading-tight">{BAR.name}</h1>
            <p className="text-menu-dark/50 text-[9px]">Saúde · Salvador · BA</p>
          </div>
        </div>
        {/* Alterna entre Frente e Verso */}
        <div className="flex gap-1.5">
          {["Frente", "Verso"].map((label, i) => (
            <button
              key={label}
              onClick={() => scrollRef.current?.scrollTo({ left: i * (scrollRef.current?.clientWidth ?? 0), behavior: "smooth" })}
              className={`px-3 py-1 rounded-full text-[10px] font-semibold transition-all ${
                currentPage === i
                  ? "bg-brasil-green text-white"
                  : "bg-brasil-yellow/20 text-menu-dark/60"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Páginas deslizantes (scroll horizontal com "snap") */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
      >
        <MenuPage
          items={items}
          categories={FRONT_CATEGORIES}
          pageLabel="— Frente —"
          showQRCode
        />
        <MenuPage
          items={items}
          categories={BACK_CATEGORIES}
          pageLabel="— Verso —"
        />
      </div>

      {/* Botões flutuantes */}
      <FeedbackWidget />
      <FaltouHojeWidget />

      {/* Rodapé */}
      <div className="bg-menu-white border-t-2 border-brasil-yellow py-4 px-6 text-center space-y-1">
        <p className="text-menu-dark/80 text-xs font-medium">
          📍 {BAR.address}
        </p>
        <p className="text-brasil-green text-xs font-bold">
          📸 {BAR.instagram}
        </p>
      </div>
    </div>
  );
}
