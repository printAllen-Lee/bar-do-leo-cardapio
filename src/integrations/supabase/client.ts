/**
 * Cliente do Supabase (banco de dados + login).
 *
 * As duas variáveis vêm do arquivo `.env` (veja `.env.example`). A chave
 * "publishable" é pública por natureza: quem protege os dados são as regras
 * de segurança (RLS) configuradas no banco, não o segredo da chave.
 *
 * Uso em qualquer arquivo:
 *   import { supabase } from "@/integrations/supabase/client";
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true, // mantém o admin logado ao recarregar a página
    autoRefreshToken: true,
  },
});
