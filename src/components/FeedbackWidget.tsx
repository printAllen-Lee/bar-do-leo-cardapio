/**
 * Botão flutuante + janela de avaliação (nota de 1 a 5 e comentário opcional).
 * Qualquer cliente pode enviar; só o admin consegue ler (regra do banco).
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Send, MessageSquare, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { LIMITS } from "@/lib/config";

/** Avaliação geral do bar (não de um item específico). */
const GENERAL_FEEDBACK_NAME = "Geral";

export default function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0); // estrela sob o mouse (pré-visualização)
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;
    setSending(true);
    setError(false);

    const { error: insertError } = await supabase.from("feedback").insert({
      item_name: GENERAL_FEEDBACK_NAME,
      rating,
      comment: comment.trim(),
    });
    setSending(false);

    // Só agradece se o banco realmente gravou.
    if (insertError) {
      console.error("Erro ao enviar feedback:", insertError);
      setError(true);
      return;
    }
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setOpen(false);
      setRating(0);
      setComment("");
    }, 2000);
  };

  return (
    <>
      {/* Botão flutuante */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
        aria-label="Deixe seu feedback"
      >
        <MessageSquare size={20} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-background/70 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-card border border-border rounded-2xl p-5 w-full max-w-sm space-y-4"
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-foreground">
                  {sent ? "Obrigado! 🎉" : "Avalie sua experiência"}
                </h3>
                <button onClick={() => setOpen(false)} aria-label="Fechar" className="text-muted-foreground hover:text-foreground">
                  <X size={18} />
                </button>
              </div>

              {sent ? (
                <p className="text-muted-foreground text-sm">Seu feedback nos ajuda a melhorar!</p>
              ) : (
                <>
                  {/* Estrelas */}
                  <div className="flex gap-1 justify-center py-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        aria-label={`${star} de 5 estrelas`}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHover(star)}
                        onMouseLeave={() => setHover(0)}
                        className="transition-transform hover:scale-125"
                      >
                        <Star
                          size={32}
                          className={
                            star <= (hover || rating)
                              ? "fill-primary text-primary"
                              : "text-muted-foreground/30"
                          }
                        />
                      </button>
                    ))}
                  </div>

                  {/* Comentário */}
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Deixe um comentário (opcional)..."
                    rows={2}
                    maxLength={LIMITS.feedbackCommentMax}
                    className="w-full bg-secondary border border-border rounded-lg p-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  />

                  {error && (
                    <p className="text-destructive text-xs text-center">
                      Não foi possível enviar agora. Tente novamente.
                    </p>
                  )}

                  <button
                    onClick={handleSubmit}
                    disabled={rating === 0 || sending}
                    className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-medium py-2.5 rounded-xl disabled:opacity-40 transition-opacity"
                  >
                    <Send size={16} />
                    {sending ? "Enviando..." : "Enviar"}
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
