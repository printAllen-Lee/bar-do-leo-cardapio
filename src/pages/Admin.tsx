/**
 * Página /admin — painel do dono.
 *
 * - Sem login: mostra a tela de e-mail e senha (Supabase Auth).
 * - Logado: três abas — Cardápio (editar preço/itens e disponibilidade),
 *   Faltou Hj (atalho de disponibilidade) e Feedbacks (avaliações dos clientes).
 *
 * Quem pode ALTERAR os dados é decidido pelo banco (RLS), não por esta tela:
 * mesmo que alguém abra /admin, o Supabase recusa a gravação sem o login certo.
 */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMenu, type MenuItem, type NewMenuItem } from "@/context/MenuContext";
import { ALL_CATEGORIES, type Category } from "@/lib/categories";
import { formatPrice, parsePrice } from "@/lib/format";
import { supabase } from "@/integrations/supabase/client";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LogIn, LogOut, Plus, X, Search, Pencil, ArrowLeft, MessageSquare, AlertCircle } from "lucide-react";
import FeedbackTab from "@/components/admin/FeedbackTab";
import FaltouHojeTab from "@/components/admin/FaltouHojeTab";
import { Link } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";

/* ─── Tela de login (autenticação real do Supabase) ─── */
function LoginScreen() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !pass) return;
    setLoading(true);
    setError("");
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    setLoading(false);
    if (authError) {
      setError("Email ou senha incorretos");
    }
  };

  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-screen bg-background px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <h1 className="text-2xl font-display font-bold text-gradient-amber mb-2">Painel Admin</h1>
      <p className="text-muted-foreground text-xs mb-8">Bar do Léo · Gestão</p>
      <div className="w-full max-w-xs space-y-4">
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="bg-secondary border-border text-foreground"
        />
        <Input
          type="password"
          placeholder="Senha"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          className="bg-secondary border-border text-foreground"
        />
        {error && <p className="text-destructive text-xs text-center">{error}</p>}
        <Button onClick={handleLogin} className="w-full gap-2" disabled={loading}>
          <LogIn className="w-4 h-4" /> {loading ? "Entrando..." : "Entrar"}
        </Button>
      </div>
    </motion.div>
  );
}

/* ─── Janela para editar ou criar um item ─── */
function ItemModal({
  item,
  onClose,
  onSave,
}: {
  /** Item sendo editado; ausente quando é um item novo. */
  item?: MenuItem;
  onClose: () => void;
  onSave: (data: NewMenuItem) => Promise<boolean>;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [price, setPrice] = useState(item ? item.price.toFixed(2) : "");
  const [priceError, setPriceError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [category, setCategory] = useState<Category>(item?.category ?? "Chopp");
  const [description, setDescription] = useState(item?.description ?? "");
  const [image, setImage] = useState(item?.image ?? "");

  const handleSubmit = async () => {
    const parsedPrice = parsePrice(price);
    if (!name.trim() || parsedPrice === null) {
      setPriceError(parsedPrice === null);
      return;
    }

    setSaving(true);
    const saved = await onSave({
      name: name.trim(),
      price: parsedPrice,
      category,
      description,
      available: item?.available ?? true,
      image: image || null,
    });
    setSaving(false);
    if (saved) onClose(); // se falhar, o modal continua aberto para tentar de novo
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-background/80 backdrop-blur-sm p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-card border border-border rounded-xl p-5 w-full max-w-md space-y-4"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-foreground">
            {item ? "Editar Item" : "Novo Item"}
          </h2>
          <button onClick={onClose} aria-label="Fechar" className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <Input placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} className="bg-secondary border-border text-foreground" />
        <Input placeholder="Preço (ex: 14,90)" inputMode="decimal" value={price} onChange={(e) => { setPrice(e.target.value); setPriceError(false); }} className="bg-secondary border-border text-foreground" />
        {priceError && <p className="text-destructive text-xs -mt-2">Informe um preço válido, como 14,90.</p>}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          className="w-full rounded-md bg-secondary border border-border text-foreground text-sm p-2.5 focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {ALL_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <Input placeholder="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} className="bg-secondary border-border text-foreground" />
        <Input placeholder="URL da imagem (opcional)" value={image} onChange={(e) => setImage(e.target.value)} className="bg-secondary border-border text-foreground" />
        <Button onClick={handleSubmit} disabled={saving} className="w-full">
          {saving ? "Salvando..." : item ? "Salvar Alterações" : "Adicionar"}
        </Button>
      </motion.div>
    </motion.div>
  );
}

/* ─── Página principal do Admin ─── */
export default function Admin() {
  const { items, toggleAvailability, addItem, updateItem } = useMenu();
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"menu" | "faltou" | "feedback">("menu");

  // Acompanha o login/logout. `onAuthStateChange` também dispara com a sessão
  // atual ao abrir a página, então não é preciso consultá-la separadamente.
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-muted-foreground text-sm">Carregando...</p>
      </div>
    );
  }

  if (!session) return <LoginScreen />;

  const filtered = items.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  /** Salva o item do modal: edita o existente ou cria um novo. */
  const handleSave = (data: NewMenuItem) =>
    editingItem ? updateItem(editingItem.id, data) : addItem(data);

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    setShowModal(true);
  };

  const openAdd = () => {
    setEditingItem(undefined);
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-background pb-8">
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-lg font-display font-bold text-gradient-amber">Painel Admin</h1>
              <p className="text-[10px] text-muted-foreground">{items.length} itens no cardápio</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {tab === "menu" && (
              <Button onClick={openAdd} size="sm" className="gap-1.5">
                <Plus className="w-4 h-4" /> Novo
              </Button>
            )}
            <Button onClick={handleLogout} size="sm" variant="ghost" className="gap-1.5 text-muted-foreground" title="Sair">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Abas */}
        <div className="flex gap-2">
          <button
            onClick={() => setTab("menu")}
            className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all ${
              tab === "menu" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
            }`}
          >
            Cardápio
          </button>
          <button
            onClick={() => setTab("faltou")}
            className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              tab === "faltou" ? "bg-red-600 text-white" : "bg-secondary text-muted-foreground"
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" /> Faltou Hj
          </button>
          <button
            onClick={() => setTab("feedback")}
            className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              tab === "feedback" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Feedbacks
          </button>
        </div>

        {tab === "menu" && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-full bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
          </div>
        )}
      </div>

      {tab === "menu" ? (
        <div className="px-4 mt-4 space-y-2">
          {filtered.map((item) => (
            <motion.div
              key={item.id}
              layout
              className="glass-card rounded-xl p-3.5 flex items-center gap-3"
            >
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${!item.available ? "text-muted-foreground line-through" : "text-foreground"}`}>
                  {item.name}
                </p>
                <p className="text-[10px] text-muted-foreground">{item.category}</p>
                <p className="text-primary text-sm font-bold mt-0.5">
                  R$ {formatPrice(item.price)}
                </p>
              </div>

              <button
                onClick={() => openEdit(item)}
                aria-label={`Editar ${item.name}`}
                className="p-2 rounded-lg bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>

              <Switch
                checked={item.available}
                aria-label={`Disponibilidade de ${item.name}`}
                onCheckedChange={() => toggleAvailability(item.id)}
              />
            </motion.div>
          ))}
        </div>
      ) : tab === "faltou" ? (
        <div className="px-4 mt-4">
          <FaltouHojeTab />
        </div>
      ) : (
        <div className="px-4 mt-4">
          <FeedbackTab />
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <ItemModal
            item={editingItem}
            onClose={() => { setShowModal(false); setEditingItem(undefined); }}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
