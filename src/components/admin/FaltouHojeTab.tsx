/**
 * Aba "Faltou Hj" do Admin: atalho rápido para marcar um item como em falta
 * ("Faltou") ou de volta ao estoque ("Voltou"), sem abrir a tela de edição.
 */
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, AlertCircle, Plus, Check } from "lucide-react";
import { useMenu } from "@/context/MenuContext";

export default function FaltouHojeTab() {
  const { items, toggleAvailability } = useMenu();
  const [search, setSearch] = useState("");

  const missing = useMemo(() => items.filter((i) => !i.available), [items]);
  const available = useMemo(
    () =>
      items
        .filter((i) => i.available)
        .filter((i) => i.name.toLowerCase().includes(search.toLowerCase())),
    [items, search]
  );

  return (
    <div className="space-y-5">
      {/* Itens que estão em falta agora */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle className="w-4 h-4 text-red-500" />
          <h2 className="text-sm font-bold text-foreground">
            Faltou Hoje ({missing.length})
          </h2>
        </div>
        {missing.length === 0 ? (
          <p className="text-muted-foreground text-xs italic px-1">
            Nenhum item marcado como em falta. Tá tudo no estoque! 🎉
          </p>
        ) : (
          <div className="space-y-2">
            {missing.map((item) => (
              <motion.div
                key={item.id}
                layout
                className="flex items-center gap-3 rounded-xl bg-red-500/10 border border-red-500/30 p-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground line-through decoration-red-500">
                    {item.name}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{item.category}</p>
                </div>
                <button
                  onClick={() => toggleAvailability(item.id)}
                  className="flex items-center gap-1.5 text-[11px] font-semibold bg-green-600 text-white px-3 py-1.5 rounded-full"
                >
                  <Check className="w-3.5 h-3.5" /> Voltou
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Busca para marcar outros itens como em falta */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
          Marcar item como faltando
        </h3>
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar item do cardápio..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-full bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="space-y-1.5 max-h-[50vh] overflow-y-auto pr-1">
          {available.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-lg bg-secondary p-2.5"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground truncate">{item.name}</p>
                <p className="text-[10px] text-muted-foreground">{item.category}</p>
              </div>
              <button
                onClick={() => toggleAvailability(item.id)}
                className="flex items-center gap-1 text-[11px] font-semibold bg-red-600 text-white px-3 py-1.5 rounded-full"
              >
                <Plus className="w-3.5 h-3.5" /> Faltou
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
