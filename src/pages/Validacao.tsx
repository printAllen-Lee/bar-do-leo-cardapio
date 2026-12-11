/**
 * Página /validacao — Área do Garçom.
 *
 * O garçom digita um PIN, depois tira (ou escolhe) uma foto do cliente que
 * participou da promoção. As fotos ficam listadas e podem ser excluídas.
 *
 * ATENÇÃO sobre segurança: o PIN (VITE_WAITER_PIN) é conferido no próprio
 * navegador. Serve apenas para esconder a tela de curiosos; NÃO protege os
 * dados. Para proteção real, as regras (RLS) da tabela `validation_photos`
 * precisam ser restritas no Supabase.
 */
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Upload, Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LIMITS } from "@/lib/config";
import type { Database } from "@/integrations/supabase/types";
import logo from "@/assets/logo-bar-do-leo.png";

type ValidationPhoto = Database["public"]["Tables"]["validation_photos"]["Row"];

/** PIN do garçom, definido no arquivo .env (nunca escrito no código). */
const WAITER_PIN = import.meta.env.VITE_WAITER_PIN;

/** Tela de PIN exibida antes da Área do Garçom. */
function LoginGate({ onAuth }: { onAuth: () => void }) {
  const [senha, setSenha] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (WAITER_PIN && senha === WAITER_PIN) {
      onAuth();
    } else {
      setError(true);
      setSenha("");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <img src={logo} alt="Bar do Léo" width={80} height={80} className="mb-6" />
      <h1 className="text-brasil-yellow font-display text-xl font-bold mb-4">Área do Garçom</h1>
      <form onSubmit={handleSubmit} className="w-full max-w-xs flex flex-col gap-3">
        <Input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => { setSenha(e.target.value); setError(false); }}
          className="bg-card border-brasil-green/30 text-foreground text-center"
        />
        {error && (
          <p className="text-red-400 text-xs text-center">
            {WAITER_PIN ? "Senha incorreta" : "PIN do garçom não configurado (VITE_WAITER_PIN)"}
          </p>
        )}
        <Button type="submit" className="bg-brasil-green hover:bg-brasil-green/90 text-white">
          Entrar
        </Button>
      </form>
      <Link to="/promocoes" className="mt-6 text-muted-foreground text-xs">← Voltar</Link>
    </div>
  );
}

export default function Validacao() {
  const [authed, setAuthed] = useState(false);
  const [photos, setPhotos] = useState<ValidationPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  /** Carrega as fotos, das mais novas para as mais antigas. */
  const fetchPhotos = async () => {
    const { data, error } = await supabase
      .from("validation_photos")
      .select("*")
      .order("uploaded_at", { ascending: false });
    if (error) {
      console.error(error);
      toast.error("Erro ao carregar as fotos");
      return;
    }
    setPhotos(data);
  };

  useEffect(() => {
    if (authed) fetchPhotos();
  }, [authed]);

  /** Valida a foto escolhida, converte para base64 e grava no banco. */
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Selecione uma imagem");
      input.value = "";
      return;
    }
    if (file.size > LIMITS.photoMaxBytes) {
      toast.error("Imagem muito grande (máx 5MB)");
      input.value = "";
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onerror = () => {
      toast.error("Erro ao processar imagem");
      setUploading(false);
    };
    reader.onloadend = async () => {
      const { error } = await supabase
        .from("validation_photos")
        .insert({ image_url: reader.result as string });

      if (error) {
        console.error(error);
        toast.error("Erro ao enviar foto");
      } else {
        toast.success("Foto enviada!");
        await fetchPhotos();
      }
      setUploading(false);
    };
    reader.readAsDataURL(file);

    // Permite escolher a mesma foto de novo depois.
    input.value = "";
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("validation_photos").delete().eq("id", id);

    if (error) {
      console.error(error);
      toast.error("Erro ao excluir foto");
    } else {
      toast.success("Foto excluída!");
      setPhotos((prev) => prev.filter((p) => p.id !== id));
    }
  };

  if (!authed) return <LoginGate onAuth={() => setAuthed(true)} />;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-4 py-8">
      <Link to="/promocoes" className="self-start mb-4 flex items-center gap-2 text-brasil-green text-sm font-medium">
        <ArrowLeft size={16} /> Voltar
      </Link>

      <h1 className="text-brasil-yellow font-display text-xl font-bold mb-2">Validação de Promoções</h1>
      <p className="text-muted-foreground text-xs text-center mb-6">
        Tire uma foto ou selecione da galeria
      </p>

      <div className="flex gap-3 mb-8">
        <Button
          onClick={() => cameraRef.current?.click()}
          disabled={uploading}
          className="bg-brasil-green hover:bg-brasil-green/90 text-white gap-2"
        >
          <Camera size={18} />
          {uploading ? "Enviando..." : "Tirar Foto"}
        </Button>
        <Button
          onClick={() => galleryRef.current?.click()}
          disabled={uploading}
          variant="outline"
          className="border-brasil-green/30 text-brasil-green gap-2"
        >
          <Upload size={18} />
          Galeria
        </Button>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileChange}
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {photos.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nenhuma foto enviada ainda</p>
      ) : (
        <div className="w-full max-w-md grid grid-cols-2 gap-3">
          {photos.map((photo) => (
            <div key={photo.id} className="relative rounded-lg overflow-hidden border border-border bg-card">
              <img src={photo.image_url} alt="Validação" className="w-full h-32 object-cover" />
              <div className="p-2 flex items-center justify-between">
                <span className={`text-[10px] font-medium ${photo.validated ? "text-brasil-green" : "text-brasil-yellow"}`}>
                  {photo.validated ? "✓ Validado" : "Pendente"}
                </span>
                <button
                  onClick={() => handleDelete(photo.id)}
                  className="text-destructive hover:text-destructive/80 transition-colors"
                  title="Excluir foto"
                  aria-label="Excluir foto"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
