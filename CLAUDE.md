# CLAUDE.md — Bar do Léo

Instruções para o Claude Code e outros assistentes que trabalharem neste projeto. Para a visão geral e a estrutura de pastas, veja o `README.md`.

## 1. Objetivo do projeto

Este repositório contém **somente o cardápio digital do Bar do Léo**, um bar na Saúde, Salvador, Bahia. O projeto resolve a falta de cardápios físicos suficientes, permitindo que o cliente consulte produtos e preços pelo próprio celular.

Não recrie o antigo sistema de criação de cardápios, chat com IA, cadastro de bares, templates, páginas de assinatura ou área multi-cliente. Essas funcionalidades foram removidas intencionalmente.

A interface e os textos visíveis ao cliente devem permanecer em português do Brasil.

## 2. Rodar localmente no Mac

Pré-requisito: Node.js 20 ou superior.

```bash
npm install
cp .env.example .env   # preencha os valores
npm run dev
```

Abra `http://localhost:8080`.

Comandos disponíveis:

```bash
npm run dev        # ambiente de desenvolvimento
npm run build      # build de produção
npm run preview    # servir o build de produção
npm test           # testes com Vitest
npm run lint       # análise com ESLint
npm run typecheck  # checagem de tipos (tsc)
```

O arquivo `.env` (fora do Git; modelo em `.env.example`) contém só a configuração pública de conexão do frontend e o PIN do garçom. Se apontar para o banco do site publicado, usa o **mesmo banco do site**: alterações feitas no Admin local afetam o cardápio real.

Nunca adicione service role, senha do banco, tokens privados ou outras credenciais ao código, à documentação ou a commits. Não exponha senhas do Admin ou do garçom em respostas e documentos.

## 3. Páginas e escopo atual

| Rota | Função |
| --- | --- |
| `/` | Cardápio principal, tela de boas-vindas, Frente/Verso, feedback e Faltou Hoje |
| `/admin` | Login e gestão do cardápio, disponibilidade, Faltou Hoje e feedbacks |
| `/promocoes` | Promoção vigente e QR code para o cliente |
| `/validacao` | Área do garçom para envio e controle de fotos da promoção |
| `/instalar` | Instalação do PWA no Android e instruções para iPhone/iPad |
| qualquer outra | Página não encontrada |

Não exponha o Admin na navegação pública do cardápio. Não adicione rotas do antigo sistema de criação de cardápios.

## 4. Arquitetura e arquivos importantes

- `src/App.tsx`: providers e rotas; `/` deve continuar abrindo o cardápio principal.
- `src/pages/Index.tsx`: boas-vindas e composição do cardápio.
- `src/components/menu/MenuPage.tsx`: apresentação das categorias e dos itens.
- `src/components/menu/MagnifierLens.tsx` e `src/hooks/useMagnifier.ts`: lupa do cardápio.
- `src/context/MenuContext.tsx`: estado compartilhado e acesso aos itens em tempo real (erros de gravação são avisados e revertidos).
- `src/lib/categories.ts`: as 16 categorias (Frente/Verso); precisa bater com a regra do banco (há teste para isso).
- `src/lib/config.ts` e `src/lib/format.ts`: dados fixos do bar, limites e formatação de preço.
- `src/components/FaltouHojeWidget.tsx`: botão animado e pop-up dos produtos indisponíveis.
- `src/components/FeedbackWidget.tsx`: envio de avaliações pelos clientes.
- `src/components/admin/`: abas de Faltou Hoje e feedbacks.
- `src/hooks/usePwaInstall.ts`: instalação e detecção do PWA.
- `src/pages/Promocoes.tsx` e `src/assets/promo-brahma-chopp.jpg`: promoção atual.
- `src/pages/Validacao.tsx`: fluxo de fotos do garçom (PIN em `VITE_WAITER_PIN`, nunca no código).
- `src/integrations/supabase/`: cliente e tipos das 3 tabelas usadas; ao mudar o schema, atualize `types.ts` (ou regenere com a CLI do Supabase).
- `src/index.css` e `tailwind.config.ts`: tokens e identidade visual.
- `vite.config.ts` e `public/manifest.json`: configuração do PWA.

Stack fixa: React 18, TypeScript 5, Vite 5, Tailwind CSS 3, componentes shadcn/Radix, Framer Motion, React Router, TanStack Query, Supabase JS e `vite-plugin-pwa`. Não migre para Next.js nem adicione um servidor local em Node, Python ou outra linguagem.

## 5. Regras de produto que não podem ser quebradas

### Paridade com o cardápio físico

- Preserve exatamente os nomes, preços e as **16 categorias** do cardápio físico.
- Não invente produtos, preços, categorias ou promoções.
- Frente: Chopp, Cerveja 600ml, Latas/Long Neck, Whisky, Diversos, Caipirinhas, Caipiroscas e Caipilé.
- Verso: Tira Gosto, Pastéis, Bolinhos, Caldos, Domingos, GIN, Destilados e Não Alcoólicas.
- Qualquer alteração real de item ou preço precisa partir de uma informação fornecida pelo dono.

### Disponibilidade e Faltou Hoje

- Item com `available = false` continua visível no cardápio, riscado e identificado como **FALTOU**; não o esconda.
- O botão flutuante abre um pop-up animado com os itens indisponíveis.
- A marcação e a restauração da disponibilidade são feitas no Admin, inclusive pela aba Faltou Hj.
- Preserve as animações de entrada e saída com Framer Motion.

### Lupa e navegação

- A lupa usa zoom de 2,5x ao pressionar e segurar.
- A lente acompanha o dedo e o scroll fica bloqueado enquanto a lupa está ativa.
- O cardápio mantém duas páginas deslizantes: Frente e Verso.

### Feedback e permissões

- Clientes podem enviar avaliação com nota de 1 a 5, nome do item de 1 a 200 caracteres e comentário de até 1000 caracteres.
- Somente a conta administrativa autenticada pode ler ou excluir feedbacks.
- Não enfraqueça políticas de RLS para fazer uma tela funcionar. Corrija autenticação e permissões de forma restrita.

### Promoções e validação

- O QR code da promoção precisa permanecer nítido, completo e escaneável; não corte a arte nem use `object-cover` para forçar preenchimento.
- Preserve o acesso discreto do garçom à validação.
- Fotos aceitas são imagens de até 5 MB. Não altere esse limite sem solicitação explícita e teste da regra.

### PWA

- Mantenha instalação pelo navegador no Android e fluxo “Adicionar à Tela de Início” no iOS/iPadOS.
- Preserve manifesto, ícones, service worker e comportamento offline.
- Não recrie o banner automático de instalação após 5 segundos; ele foi removido intencionalmente.

## 6. Interface

- Preserve a aparência de cardápio físico laminado com a identidade brasileira já existente.
- Use os tokens semânticos e as variantes existentes; não introduza cores fixas avulsas em novos componentes.
- O uso principal é no celular. Verifique toque, leitura de preços, scroll horizontal, pop-ups e instalação em viewport móvel.
- Não troque a identidade visual nem reorganize páginas sem pedido explícito.

## 7. Banco e dados

Tabelas usadas pelo app: `menu_items`, `feedback` e `validation_photos`.

- Preserve RLS ativa e permissões mínimas necessárias em todas as tabelas.
- Leitura pública de `menu_items` é necessária para o cardápio funcionar.
- Escritas administrativas devem continuar restritas ao administrador autenticado.
- Não altere migrations já aplicadas; quando uma mudança de schema for realmente necessária, crie uma migration nova e descreva o impacto.
- Não execute mudanças destrutivas ou apague dados sem autorização explícita.
- Trate erros das operações assíncronas e não afirme que uma gravação funcionou sem confirmar o resultado.

## 8. Fluxo obrigatório para futuras alterações

1. Leia `CLAUDE.md`, `README.md` e os arquivos envolvidos antes de editar.
2. Delimite o que entra e o que não entra na tarefa; preserve tudo que não foi pedido.
3. Para tarefas grandes, divida em etapas pequenas e independentes.
4. Faça a menor alteração que resolve o pedido e mantenha os contratos de dados existentes.
5. Ao mudar preços, limites, permissões ou disponibilidade, adicione um teste específico com os valores reais da regra.
6. Execute `npm test`, `npm run build` e `npm run lint` quando aplicável. Não apague testes para contornar falhas.
7. Para mudanças visuais ou de fluxo, teste no navegador em celular e desktop. Para Admin, teste com sessão autenticada; para feedback e disponibilidade, confirme a leitura depois da gravação.
8. Informe o que foi testado e o que não foi testado. Nunca diga que um fluxo funciona apenas porque o build passou.

## 9. Modelo curto de pedido para o Claude Code

```text
Leia CLAUDE.md e README.md.
Objetivo: [descrever a alteração].
Preserve: [regras e fluxos que não podem mudar].
Fora do escopo: [o que não deve ser tocado].
Arquivos prováveis: [se souber].
Critérios de aceite: [resultado observável].
Ao final, rode os testes relevantes, o build e me diga o que foi verificado no navegador.
```
