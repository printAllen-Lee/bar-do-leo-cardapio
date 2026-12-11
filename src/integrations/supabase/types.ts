/**
 * Tipos das tabelas do Supabase usadas pelo app.
 *
 * Originalmente gerado pelo Supabase CLI; aqui foi reduzido às 3 tabelas que o
 * cardápio realmente usa. Para regenerar a partir do banco:
 *   npx supabase gen types typescript --project-id <id> > src/integrations/supabase/types.ts
 */

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.4";
  };
  public: {
    Tables: {
      /** Itens do cardápio. Leitura pública; escrita só pelo admin. */
      menu_items: {
        Row: {
          id: string;
          name: string;
          description: string;
          price: number;
          category: string;
          available: boolean;
          image: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string;
          price: number;
          category: string;
          available?: boolean;
          image?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["menu_items"]["Insert"]>;
        Relationships: [];
      };
      /** Avaliações dos clientes. Qualquer um envia; só o admin lê. */
      feedback: {
        Row: {
          id: string;
          item_name: string;
          rating: number;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          item_name: string;
          rating: number;
          comment?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["feedback"]["Insert"]>;
        Relationships: [];
      };
      /** Fotos enviadas pelo garçom para validar a promoção (imagem em base64). */
      validation_photos: {
        Row: {
          id: string;
          image_url: string;
          uploaded_at: string;
          validated: boolean;
        };
        Insert: {
          id?: string;
          image_url: string;
          uploaded_at?: string;
          validated?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["validation_photos"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
