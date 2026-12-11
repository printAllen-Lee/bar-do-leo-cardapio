/**
 * Aba "Feedbacks" do Admin: média das notas e lista das avaliações dos clientes.
 * O banco só devolve estes dados para o administrador logado.
 */
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Star, MessageSquare } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type Feedback = Database["public"]["Tables"]["feedback"]["Row"];

export default function FeedbackTab() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data, error: loadError } = await supabase
        .from("feedback")
        .select("*")
        .order("created_at", { ascending: false });
      if (loadError) {
        console.error("Erro ao carregar feedbacks:", loadError);
        setError(true);
      } else {
        setFeedbacks(data);
      }
      setLoading(false);
    };
    load();
  }, []);

  /** Média das notas com 1 casa decimal ("–" enquanto não há avaliações). */

  const avg = feedbacks.length
    ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)
    : "–";

  if (loading) {
    return <p className="text-muted-foreground text-sm text-center py-8">Carregando feedbacks...</p>;
  }

  if (error) {
    return <p className="text-destructive text-sm text-center py-8">Não foi possível carregar os feedbacks.</p>;
  }

  if (!feedbacks.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <MessageSquare className="w-10 h-10 mb-3 opacity-40" />
        <p className="text-sm">Nenhum feedback recebido ainda</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Resumo */}
      <div className="glass-card rounded-xl p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Total de feedbacks</p>
          <p className="text-2xl font-bold text-foreground">{feedbacks.length}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Média</p>
          <div className="flex items-center gap-1">
            <Star className="w-5 h-5 fill-primary text-primary" />
            <span className="text-2xl font-bold text-foreground">{avg}</span>
          </div>
        </div>
      </div>

      {/* Lista */}
      {feedbacks.map((fb) => (
        <div key={fb.id} className="glass-card rounded-xl p-3.5 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-primary">{fb.item_name}</span>
            <span className="text-[10px] text-muted-foreground">
              {new Date(fb.created_at).toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-3.5 h-3.5 ${s <= fb.rating ? "fill-primary text-primary" : "text-muted-foreground/20"}`}
              />
            ))}
          </div>
          {fb.comment && (
            <p className="text-sm text-foreground/80 italic">"{fb.comment}"</p>
          )}
        </div>
      ))}
    </div>
  );
}
