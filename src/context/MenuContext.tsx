/**
 * Estado compartilhado do cardápio.
 *
 * O `MenuProvider` (colocado em App.tsx) busca os itens no Supabase uma vez e
 * os disponibiliza para qualquer tela através do hook `useMenu()`.
 * Assim o cardápio do cliente e o painel Admin sempre mostram os mesmos dados.
 *
 * Tempo real: ao se inscrever nas mudanças da tabela, qualquer alteração feita
 * no Admin aparece no celular dos clientes sem precisar recarregar a página.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Category } from "@/lib/categories";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  /** `false` = item em falta ("FALTOU"): continua visível, mas riscado. */
  available: boolean;
  image?: string | null;
}

/** Dados necessários para criar um item (o `id` é gerado pelo banco). */
export type NewMenuItem = Omit<MenuItem, "id">;

interface MenuContextType {
  items: MenuItem[];
  loading: boolean;
  /** `true` se não foi possível carregar o cardápio do banco. */
  loadError: boolean;
  /** Inverte a disponibilidade ("Faltou"/"Voltou"). Retorna `true` se salvou. */
  toggleAvailability: (id: string) => Promise<boolean>;
  /** Cria um item novo. Retorna `true` se salvou. */
  addItem: (item: NewMenuItem) => Promise<boolean>;
  /** Altera campos de um item existente. Retorna `true` se salvou. */
  updateItem: (id: string, updates: Partial<NewMenuItem>) => Promise<boolean>;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export function MenuProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  /** Lê todos os itens do banco, do mais antigo para o mais novo. */
  const fetchItems = async () => {
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Erro ao carregar o cardápio:", error);
      setLoadError(true);
    } else {
      setItems(data.map((row) => ({ ...row, category: row.category as Category })));
      setLoadError(false);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();

    // Recarrega a lista sempre que a tabela mudar (inclusive por outro aparelho).
    const channel = supabase
      .channel("menu_items_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "menu_items" }, fetchItems)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const updateItem = async (id: string, updates: Partial<NewMenuItem>) => {
    // Atualização "otimista": a tela muda na hora, sem esperar o banco.
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));

    const { error } = await supabase.from("menu_items").update(updates).eq("id", id);
    if (error) {
      // O banco recusou (ex.: sem login de admin): avisa e volta ao valor real.
      console.error("Erro ao salvar item:", error);
      toast.error("Não foi possível salvar. Verifique seu login e tente de novo.");
      await fetchItems();
      return false;
    }
    return true;
  };

  const toggleAvailability = async (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return false;
    return updateItem(id, { available: !item.available });
  };

  const addItem = async (newItem: NewMenuItem) => {
    const { data, error } = await supabase
      .from("menu_items")
      .insert(newItem)
      .select()
      .single();

    if (error) {
      console.error("Erro ao adicionar item:", error);
      toast.error("Não foi possível adicionar o item.");
      return false;
    }
    setItems((prev) => [...prev, { ...data, category: data.category as Category }]);
    return true;
  };

  return (
    <MenuContext.Provider value={{ items, loading, loadError, toggleAvailability, addItem, updateItem }}>
      {children}
    </MenuContext.Provider>
  );
}

// O hook fica no mesmo arquivo do Provider de propósito (padrão simples de Context).
// eslint-disable-next-line react-refresh/only-export-components
export function useMenu() {
  const context = useContext(MenuContext);
  if (!context) throw new Error("useMenu precisa ser usado dentro do <MenuProvider>");
  return context;
}
