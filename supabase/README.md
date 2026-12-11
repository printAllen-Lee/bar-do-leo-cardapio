# Banco de dados (Supabase)

`migrations/` guarda o histórico de alterações do banco, em ordem de data.
**Não edite migrations antigas**: se precisar mudar o banco, crie uma nova.

## Tabelas usadas pelo app

| Tabela | Leitura | Escrita |
| --- | --- | --- |
| `menu_items` | pública (o cardápio precisa) | só o administrador |
| `feedback` | só o administrador | qualquer cliente (nota 1–5, nome até 200 e comentário até 1000 caracteres) |
| `validation_photos` | usada pela Área do Garçom | ver observação abaixo |

## Observações

- As primeiras migrations criaram tabelas de um sistema antigo de vários bares
  (`bars`, `bar_menu_items`, `bar_chat_sessions`, `profiles`). **O app atual não
  usa essas tabelas**; ficam aqui apenas porque o histórico não deve ser reescrito.
- A tabela `validation_photos` existe no banco publicado, mas sua criação **não
  está** nas migrations deste repositório. Antes de recriar o banco do zero, crie
  uma migration com: `id uuid`, `image_url text`, `uploaded_at timestamptz`,
  `validated boolean`, e restrinja as permissões (RLS).
