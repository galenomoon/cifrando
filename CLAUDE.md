@AGENTS.md

## Sobre o Projeto

Cifrando é uma plataforma de criação e gerenciamento de cifras para compositores. O foco principal é um editor leve e rápido — a sensação deve ser a de editar um arquivo de texto simples.

Inspiração visual: **VSCode** (sidebar, ícones, syntax highlight) + **Yaak** (layout de workspace, espaço generoso).

Spec completo: `docs/superpowers/specs/2026-07-31-cifrando-design.md`

---

## Stack

- **Framework:** Next.js 16 (App Router) — ler `node_modules/next/dist/docs/` antes de escrever qualquer código
- **Linguagem:** TypeScript
- **Estilo:** Tailwind CSS v4
- **Editor:** CodeMirror 6 com extensão customizada para cifras
- **ORM:** Prisma
- **Banco:** PostgreSQL
- **Auth:** JWT em cookie httpOnly (bcrypt para senha)
- **PDF export:** fora do escopo desta versão

---

## Páginas e Rotas

```
/                     Landing + Login (email/senha)
/register             Cadastro
/app                  Dashboard — lista de cifras (Server Component, load-once)
/app/new              Editor em branco
/app/[id]             View de uma cifra (modo leitura)
/app/[id]/edit        Editor de cifra existente
/explore              Busca pública por título + @username (foco futuro)
/[username]           Perfil público de um compositor
```

---

## Modelo de Dados

```prisma
model User {
  id          String       @id @default(cuid())
  email       String       @unique
  username    String       @unique
  artistName  String
  password    String       // bcrypt hash
  createdAt   DateTime     @default(now())
  cifras      Cifra[]
  savedCifras SavedCifra[]
}

model Cifra {
  id        String       @id @default(cuid())
  title     String
  artist    String?
  key       String?      // tonalidade original (ex: "Am")
  capo      Int          @default(0)
  content   String       // texto puro, tom original sempre preservado
  isPublic  Boolean      @default(false)
  userId    String
  user      User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  savedBy   SavedCifra[]
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt
}

model SavedCifra {
  id              String   @id @default(cuid())
  userId          String
  cifraId         String
  transposeOffset Int      @default(0) // semitons a partir do original
  capo            Int      @default(0) // capo preferido deste usuário
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  cifra           Cifra    @relation(fields: [cifraId], references: [id], onDelete: Cascade)
  savedAt         DateTime @default(now())

  @@unique([userId, cifraId])
}
```

---

## Editor

### Formato do conteúdo

Texto puro. Linhas de acorde ficam acima das linhas de letra (tablatura clássica):

```
Am        G      F
Quando eu era criança
```

Uma linha é "linha de acorde" se todos os seus tokens são acordes válidos. Detectado em runtime pelo parser — nada especial é armazenado.

### Modos de digitação

- **Modo Texto:** digitação normal, fonte Roboto Mono
- **Modo Acorde:** toolbar do bottom expande o teclado de acordes

### Toolbar de acordes (bottom fixo, duas páginas)

```
Página 1 — notas:      [ C ][ D ][ E ][ F ][ G ][ A ][ B ]   [→#]
Página 2 — modif.:     [ # ][ b ][ m ][ M ][ 7 ][ 9 ][ 4 ]   [←]
```

Composição sequencial: `A` → `m` → `7` insere `Am7` no cursor.

### Highlight

Extensão CodeMirror detecta linhas de acorde e aplica cor de destaque. Linhas de letra ficam na cor padrão.

### Transposição

Controle `Tom ▲▼` no header. Altera offset local em semitons, re-renderiza acordes sem modificar o `content` armazenado. Usuários podem salvar seu offset preferido via `SavedCifra.transposeOffset`.

### Autosave

Debounce 1.5s. Indicador discreto `salvando… / salvo` no header.

---

## Estratégia de Dados

**Carregamento inicial:** `/app` é Server Component — lê JWT do cookie, consulta Prisma, injeta dados no HTML. Zero tela de carregamento.

**Mutations (client-side, manuais):**
```
POST   /api/cifras              criar
PATCH  /api/cifras/[id]         editar / toggle público
DELETE /api/cifras/[id]         deletar
POST   /api/cifras/[id]/save    salvar cifra de outro usuário
PATCH  /api/cifras/[id]/save    atualizar tom/capo salvo
```

Todas as mutations usam optimistic update. Sem loading screens.

---

## Auth

- JWT em cookie httpOnly — sem exposição ao JS do cliente
- Middleware Next.js protege `/app/**`
- Cadastro: `email`, `senha`, `username` (único), `nome artístico`

---

## Organização de Arquivos

- **Um componente por arquivo.** Nunca definir múltiplos componentes exportados no mesmo arquivo.
- Componentes globais ficam em `/components/`.
- Componentes de escopo específico ficam em `_components/` dentro da pasta da rota, prefixados pelo módulo.
- Constantes de escopo fechado ficam em `_constants/` dentro da pasta da rota.
- Funções de formatação globais ficam em `lib/format.ts`.
- Arquivos `page.tsx` contêm apenas o componente de página.

---

## Mobile First

- Breakpoint `md` (768px): abaixo é mobile, acima é desktop
- Navegação: Tab Navigation bottom no mobile, sidebar no desktop
- Modais/formulários: Drawer (bottom sheet) no mobile, Dialog no desktop
- Áreas clicáveis mínimas: 44px

---

## Validação com Zod

- Mensagens descrevem **exatamente por que** o campo falhou
- Nunca usar `"inválido"` ou `"obrigatório"` sem contexto
- `mode: 'onBlur'` em todos os `useForm`

---

## Regras de Desenvolvimento

- Sem comentários no código
- Nomes de variáveis explicativos, sem abreviações
- Arquivos: `kebab-case` | Frontend: `camelCase`
- Nenhum request encadeado no frontend — orquestrar no backend
- Toda filtragem e regra de negócio no backend

## Componentes de UI Reutilizáveis

Os componentes abaixo estão em `components/` e **devem ser usados sempre** que o elemento correspondente for necessário — nunca recriar os estilos inline ou em string local:

- **`FormInput`** (`components/form-input.tsx`) — input de texto padrão da plataforma (borda inferior, fonte mono, foco ciano). Usar em todos os formulários: auth, configurações e qualquer novo form.
- **`FormButton`** (`components/form-button.tsx`) — botão primário (`variant="primary"`, padrão) ou secundário/outline (`variant="outline"`). Usar em todos os formulários no lugar de `<button>` estilizado manualmente.
