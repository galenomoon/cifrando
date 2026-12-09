@AGENTS.md

## Sobre o Projeto

Cifrando é um app de cifras e repertórios para músicos: tudo que o Cifra Club faz, mais rápido e sem anúncios, com edição (fork) e composição próprias. O centro do produto é montar e tocar repertórios, com dois ambientes: **Palco** (performance ao vivo) e **Estúdio** (composição).

- Inspiração visual: **Obsidian** (paleta, layout ribbon + sidebar + abas + status bar).
- **Offline first:** a UI lê e escreve no banco local do aparelho; a rede só sincroniza e busca no Cifra Club.
- **Login opcional:** obrigatório só para criar conteúdo autoral e compartilhar repertórios.
- Instalável como **PWA** e como **APK** Android (Capacitor, a partir da fase 4).

Spec: `docs/superpowers/specs/2026-12-08-cifrando-v2-design.md`. Planos por fase em `docs/superpowers/plans/`.

---

## Estrutura (monorepo npm workspaces)

```
app/    SPA (Vite + React + TS + Tailwind v4 + React Router + vite-plugin-pwa)
core/   domínio compartilhado em TS puro: parser de cifra, transposição (e depois sync, ordenação)
api/    Next.js só como backend: route handlers + Prisma + Postgres; serve o build do app como estático
```

- O `api/` não tem páginas. O build do `app/` é copiado para `api/public` (`api/scripts/copy-app-build.mjs`), e um rewrite `fallback` em `api/next.config.ts` devolve `index.html` para qualquer rota fora de `/api/`.
- `api/public` é gerado: nunca editar nem versionar.
- O `AGENTS.md` vale para o `api/`: ler `node_modules/next/dist/docs/` antes de mexer em Next.
- Exceção ao padrão Expo dos projetos pessoais: o APK sai do mesmo build web via Capacitor. O resto do padrão de release (keystore fixa, CI, smoke test, repo `*-releases`) vale igual.

## Comandos

```bash
npm run dev          # api (3000) + app (5173, com proxy de /api)
npm test             # todos os workspaces (core com cobertura 100% obrigatória)
npm run typecheck
npm run lint
npm run build:app
```

- Vitest roda em todos os workspaces (instalado na raiz). O typecheck do `api/` precisa do Prisma Client gerado (`npx prisma generate` em `api/`).
- Testes de integração do `api/` usam um Postgres real em `TEST_DATABASE_URL` (sem ela, são pulados com aviso; no CI são obrigatórios via `REQUIRE_DATABASE_TESTS=1`). Para rodar localmente: crie um banco, rode `DATABASE_URL=<banco de teste> npx prisma migrate deploy` em `api/` e exporte `TEST_DATABASE_URL`.
- Depois de mudar o schema, reinicie o `next dev`: ele mantém o Prisma Client antigo em memória.

---

## Regras de arquitetura

- **Lógica de domínio vive em `core/`** e é usada por `app/` e `api/`. Componente React nunca reimplementa regra (transposição, classificação de linha, ordenação, merge de sync): chama `core/`.
- O servidor é a autoridade em validação, permissão e conflito. O cliente esconde o que o usuário não pode fazer, mas é o servidor que recusa.
- Nenhuma tela espera a rede para mostrar dados: lê do banco local primeiro.
- Conteúdo de cifra do Cifra Club **nunca** é gravado no Postgres; só a referência. Vira registro no banco quando editado (fork).
- Uma única cópia de React no monorepo: `app/` e `api/` usam a mesma versão exata.
- **Sync:** todo registro sincronizado tem `updatedAt` (relógio monotônico, `utils/read-monotonic-time.ts`) e `dirty`; exclusões vão para a tabela `deletions`. Escrever sempre pelos repositórios em `app/src/database/`, nunca direto no Dexie, para não perder o rastreamento. Um endpoint só: `POST /api/sync` (last-write-wins por registro, cursor na hora do servidor).
- **Notas da música** (`songNotes`): registro próprio por usuário e música, em HTML do editor Tiptap (carregado sob demanda), com versão separada das preferências para uma não apagar a outra.
- **Histórico** (`history`): só no aparelho, não sincroniza; guarda cifras da biblioteca e prévias do Cifra Club.
- **Sessão:** token bearer aleatório (o servidor guarda só o hash), validade deslizante de 365 dias. Sem cookie, sem JWT.
- **Repertórios compartilhados:** níveis `owner` / `editor` / `viewer` (`canEditSetlist`, `canManageSetlistMembers` no `core`). O servidor decide; a UI só esconde. Músicas de outros membros ficam na tabela local `sharedSongs`, fora da biblioteca.
- **Publicar:** só composições próprias (`canPublishSong`). Versão de cifra do Cifra Club nunca é pública.

## Organização de arquivos (app/)

- **Um componente por arquivo**, nome em `kebab-case.tsx`.
- `src/components/` para o que é global; `_components/` dentro da pasta da rota para o que é só dela. Idem `constants/` vs `_constants/`, `utils/` vs `_utils/`, `hooks/`.
- Páginas em `src/routes/<rota>/<rota>-page.tsx`.
- Cores e fontes só pelos tokens do `src/styles/theme.css` (`bg-surface`, `text-text-faint`, `text-accent`...). Nunca hex em componente.
- Ícones: `lucide-react` (os mesmos do Obsidian), 18px, `strokeWidth={ICON_STROKE_WIDTH}`.

## Mobile first

- Breakpoint `md` (768px). Abaixo: conteúdo + abas inferiores. Acima: ribbon + sidebar + status bar.
- A troca de layout é por CSS, nunca por JS lendo a largura.
- Modais/formulários: bottom sheet no mobile, dialog no desktop.
- Áreas clicáveis mínimas de 44px.

## Validação

- Mensagens de erro dizem **exatamente por que** o campo falhou. Nunca "inválido" ou "obrigatório" sem contexto.

## Regras de código

- Sem comentários no código.
- Nomes explicativos, sem abreviações. Funções com verbo.
- Sem `else`, sem `if` aninhado: early return.
- Nenhum request encadeado no frontend: orquestrar no backend.
