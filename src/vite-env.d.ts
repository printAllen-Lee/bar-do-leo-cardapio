/// <reference types="vite/client" />

/** Variáveis de ambiente que o app lê (definidas no arquivo `.env`). */
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string;
  /** PIN da Área do Garçom (apenas uma trava simples de tela, não é segurança forte). */
  readonly VITE_WAITER_PIN?: string;
}
