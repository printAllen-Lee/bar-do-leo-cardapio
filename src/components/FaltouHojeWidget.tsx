/**
 * Botão animado "Faltou hj" + pop-up com os itens indisponíveis.
 * Só aparece quando existe pelo menos um item com `available = false`.
 * Quem marca/desmarca os itens é o dono, no painel Admin.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, X, Ban } from "lucide-react";
import { useMenu } from "@/context/MenuContext";

export default function FaltouHojeWidget() {
  const { items } = useMenu();
  const [open, setOpen] = useState(false);
  const missing = items.filter((i) => !i.available);

  if (missing.length === 0) return null;

  return (
    <>
      {/* Botão flutuante — pulsa, balança e brilha */}
      <motion.button
        onClick={() => setOpen(true)}
        initial={{ scale: 0, rotate: -180, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.4 }}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.06 }}
        className="fixed bottom-20 right-4 z-40 group"
        aria-label="Ver itens que faltaram hoje"
      >
        {/* Halo pulsante */}
        <motion.span
          className="absolute inset-0 rounded-full bg-red-500"
          animate={{ scale: [1, 1.6], opacity: [0.55, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.span
          className="absolute inset-0 rounded-full bg-red-500"
          animate={{ scale: [1, 1.9], opacity: [0.35, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", delay: 0.6 }}
        />

        {/* Botão principal */}
        <motion.div
          className="relative flex items-center gap-2 pl-3 pr-4 py-2.5 rounded-full shadow-[0_8px_24px_-4px_rgba(220,38,38,0.6)] bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white border border-red-400/40"
          animate={{ rotate: [0, -3, 3, -2, 2, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2.5, ease: "easeInOut" }}
        >
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
          >
            <AlertCircle className="w-4 h-4" />
          </motion.span>
          <span className="text-xs font-extrabold tracking-wide uppercase">
            Faltou hj
          </span>
          <span className="ml-0.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-white text-red-600 text-[11px] font-black shadow-inner">
            {missing.length}
          </span>

          {/* Brilho que atravessa o botão */}
          <motion.span
            className="pointer-events-none absolute inset-0 rounded-full overflow-hidden"
            aria-hidden
          >
            <motion.span
              className="absolute top-0 -left-1/2 w-1/2 h-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg]"
              animate={{ left: ["-50%", "150%"] }}
              transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }}
            />
          </motion.span>
        </motion.div>
      </motion.button>

      {/* Pop-up — entrada com mola, exit suave */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(false)}
          >
            {/* Backdrop com blur animado */}
            <motion.div
              className="absolute inset-0 bg-black/70 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.5, y: 80, opacity: 0, rotate: -3 }}
              animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.7, y: 60, opacity: 0, rotate: 2 }}
              transition={{ type: "spring", damping: 18, stiffness: 260, mass: 0.9 }}
              className="relative bg-menu-white rounded-3xl w-full max-w-sm overflow-hidden shadow-[0_30px_80px_-10px_rgba(220,38,38,0.5)] border-2 border-red-500/30"
            >
              {/* Header com listras tipo fita de aviso */}
              <div className="relative bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white px-5 py-4 overflow-hidden">
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, #000 0 12px, transparent 12px 24px)",
                  }}
                />
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <motion.div
                      initial={{ rotate: -90, scale: 0 }}
                      animate={{ rotate: 0, scale: 1 }}
                      transition={{ delay: 0.2, type: "spring", damping: 10, stiffness: 200 }}
                      className="bg-white/20 rounded-full p-1.5"
                    >
                      <Ban className="w-5 h-5" />
                    </motion.div>
                    <div>
                      <h2 className="font-black text-base leading-tight tracking-wide uppercase">
                        Faltou Hoje
                      </h2>
                      <p className="text-[10px] text-white/80 font-medium">
                        {missing.length} {missing.length === 1 ? "item" : "itens"} indisponíveis
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setOpen(false)}
                    className="hover:rotate-90 transition-transform duration-300 bg-white/10 rounded-full p-1.5"
                    aria-label="Fechar"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-4 max-h-[60vh] overflow-y-auto bg-menu-white">
                <p className="text-menu-dark/60 text-xs mb-3 italic">
                  Painho, esses aqui não tem hoje:
                </p>
                <motion.ul
                  className="space-y-2"
                  initial="hidden"
                  animate="show"
                  variants={{
                    hidden: {},
                    show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } },
                  }}
                >
                  {missing.map((i) => (
                    <motion.li
                      key={i.id}
                      variants={{
                        hidden: { opacity: 0, x: -20 },
                        show: { opacity: 1, x: 0 },
                      }}
                      transition={{ type: "spring", damping: 18, stiffness: 220 }}
                      className="flex justify-between items-center bg-red-50 border border-red-200 rounded-xl px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-menu-dark text-sm font-bold line-through decoration-red-600/70 truncate">
                          {i.name}
                        </p>
                        <p className="text-menu-dark/50 text-[10px] uppercase tracking-wide">
                          {i.category}
                        </p>
                      </div>
                      <span className="ml-2 shrink-0 text-[9px] font-black bg-red-600 text-white px-2 py-1 rounded shadow-sm">
                        FALTOU
                      </span>
                    </motion.li>
                  ))}
                </motion.ul>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
