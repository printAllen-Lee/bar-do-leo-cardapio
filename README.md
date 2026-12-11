# Bar do Léo — Cardápio Digital

Cardápio digital do **Bar do Léo** (Saúde, Salvador - BA), publicado em
**https://cardapiodoleo.site**. O cliente abre o cardápio no celular, vê preços
em tempo real e o dono atualiza tudo por um painel administrativo.

## O que o sistema faz

| Rota | Quem usa | Função |
| --- | --- | --- |
| `/` | Cliente | Cardápio com **Frente** e **Verso**, lupa (segure o dedo), avaliação e botão **Faltou hj** |
| `/promocoes` | Cliente | Promoção do dia com QR Code |
| `/instalar` | Cliente | Como instalar o cardápio como app (PWA) |
| `/admin` | Dono | Login; editar preços/itens; marcar itens em falta; ler avaliações |
| `/validacao` | Garçom | Protegida por PIN; envia fotos para validar a promoção |

Regras de negócio importantes:

- Item em falta (`available = false`) **continua visível**, riscado e com a etiqueta **FALTOU**.
- Mudanças feitas no Admin aparecem **em tempo real** no celular dos clientes.
- Os preços e as 16 categorias seguem o cardápio físico (ver `src/lib/categories.ts`).
- Só o administrador autenticado altera o cardápio e lê as avaliações (regras RLS no banco).

## Tecnologias

- **React 18 + TypeScript** — telas e lógica
- **Vite** — servidor de desenvolvimento e build
- **Tailwind CSS + shadcn/ui** — estilos e componentes básicos
- **Framer Motion** — animações
- **Supabase** — banco PostgreSQL, login do admin e tempo real
- **vite-plugin-pwa** — instalação no celular e uso offline
- **Vitest + Testing Library** — testes automatizados

## Como rodar no seu computador

Pré-requisito: [Node.js](https://nodejs.org) 20 ou superior.

```bash
npm install
cp .env.example .env     # depois preencha os valores no arquivo .env
npm run dev              # abre em http://localhost:8080
```

> ⚠️ Se o `.env` apontar para o banco real do bar, o que você alterar em `/admin`
> muda o cardápio **de verdade**. Para estudar com segurança, crie um projeto
> Supabase gratuito próprio e aplique as migrations de `supabase/migrations`.

Outros comandos:

```bash
npm test             # testes automatizados
npm run lint         # confere o estilo do código
npm run typecheck    # confere os tipos do TypeScript
npm run build        # gera a versão de produção em dist/
npm run preview      # serve a versão de produção localmente
```

## Estrutura do projeto

```
src/
├── main.tsx                 # ponto de entrada
├── App.tsx                  # providers globais + rotas
├── pages/                   # uma página por rota
│   ├── Index.tsx            #   /          boas-vindas + cardápio
│   ├── Admin.tsx            #   /admin     painel do dono
│   ├── Promocoes.tsx        #   /promocoes
│   ├── Validacao.tsx        #   /validacao área do garçom
│   ├── Instalar.tsx         #   /instalar
│   └── NotFound.tsx         #   404
├── components/
│   ├── menu/                # MenuPage (uma face do cardápio) e MagnifierLens (lupa)
│   ├── admin/               # abas "Faltou Hj" e "Feedbacks"
│   ├── FaltouHojeWidget.tsx # botão animado + pop-up dos itens em falta
│   ├── FeedbackWidget.tsx   # avaliação do cliente
│   └── ui/                  # componentes base do shadcn/ui
├── context/MenuContext.tsx  # itens do cardápio compartilhados (+ tempo real)
├── hooks/                   # useMagnifier (lupa) e usePwaInstall (instalar app)
├── lib/                     # categorias, dados do bar, formatação de preço
├── integrations/supabase/   # cliente e tipos do banco
└── assets/                  # logo e arte da promoção
supabase/migrations/         # histórico do banco (tabelas e regras de segurança)
public/                      # manifest do PWA, ícones, robots.txt
```

### Por onde começar a ler o código

1. `src/App.tsx` — mostra as rotas do app.
2. `src/context/MenuContext.tsx` — de onde vêm os dados.
3. `src/pages/Index.tsx` e `src/components/menu/MenuPage.tsx` — o que o cliente vê.
4. `src/pages/Admin.tsx` — como o dono edita o cardápio.

## Banco de dados e segurança

Tabelas usadas: `menu_items`, `feedback` e `validation_photos`
(detalhes em `supabase/README.md`).

- A chave do `.env` é a **publishable** (pública por natureza). Ela só funciona
  dentro do que as regras RLS permitem. **Nunca** coloque a chave `service_role`
  ou senhas no código.
- O PIN do garçom fica em `VITE_WAITER_PIN` e é conferido no navegador: é uma
  trava de tela, não segurança forte.

## Publicação

O site é servido pela hospedagem do Lovable. Este repositório é o código-fonte;
subir código aqui **não** altera o site publicado. Ao publicar, defina as
variáveis do `.env.example` no ambiente de hospedagem.
