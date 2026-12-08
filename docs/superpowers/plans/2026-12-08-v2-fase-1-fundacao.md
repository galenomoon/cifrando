# Cifrando v2 — Fase 1: Fundação

> **Para agentes:** use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para executar tarefa por tarefa. Os passos usam checkbox (`- [ ]`).

> **Mudança durante a execução (2026-12-08):** o dono decidiu apagar o app antigo inteiro. O app novo foi direto para `/` (não `/v2/`), `api/` virou só backend (auth, Cifra Club, Prisma) e `api/public` passou a ser inteiramente gerado a partir de `app/dist`. As tarefas abaixo que falam de `/v2/` e de "app antigo sem regressão" foram executadas nessa forma nova. A conferência do app antigo (Tarefa 3, passo 5) deixou de existir.

**Spec:** `docs/superpowers/specs/2026-12-08-cifrando-v2-design.md`

**Objetivo:** transformar o repo em monorepo (`api/`, `app/`, `core/`), extrair a lógica de cifra para `core/`, criar o shell do app novo com o visual do Obsidian, instalável como PWA, servido pelo mesmo domínio em `/v2/`, com CI rodando testes de tudo.

**Ao final da fase:** o app atual continua no ar em `/` sem mudança de comportamento. O app novo abre em `/v2/`, instala como PWA, abre offline (shell) e navega entre Biblioteca, Repertórios e Buscar (telas vazias desenhadas, sem dados ainda: dados são a fase 2).

**Arquitetura:**
- `api/` é o Next.js atual movido sem alterar comportamento. Ele passa a servir também o build estático do SPA em `/v2/`.
- `app/` é Vite + React + TS + Tailwind v4, buildado com `base: '/v2/'`. O build é copiado para `api/public/v2` antes do `next build`.
- `core/` é TS puro, consumido como código-fonte: o Vite compila direto e o Next usa `transpilePackages`.
- Na fase 8 (aposentar o frontend antigo), o app novo sobe de `/v2/` para `/`.

**Stack nova:** Vite, React 19, React Router (modo biblioteca), Tailwind v4 (`@tailwindcss/vite`), `lucide-react` (os ícones do próprio Obsidian), `vite-plugin-pwa`, `@fontsource/inter` + `@fontsource/jetbrains-mono` (fontes locais, porque Google Fonts não funciona offline), Vitest + Testing Library.

## Regras globais (valem em toda tarefa)

- Um componente por arquivo, nome em `kebab-case.tsx`.
- Sem `else` e sem `if` aninhado: só early return.
- Sem comentários no código.
- Funções com nome de verbo, descritivo.
- `components/` para o que é global e `_components/` para o que é de uma rota só (idem `_constants`, `_utils`).
- Mobile first, breakpoint `md` (768px), área clicável mínima de 44px.
- Toda versão de pacote nova vem do `npm install <pacote>` (a mais recente estável). Não fixar versões de memória.
- Commit ao fim de cada tarefa, com a mensagem indicada.

---

## Mapa de arquivos

| Caminho | Ação | Responsabilidade |
|---|---|---|
| `package.json` (raiz) | Reescrever | Workspaces `core`, `app`, `api` e scripts agregados |
| `api/**` | Mover | Todo o Next atual (`app/`, `components/`, `hooks/`, `lib/`, `prisma/`, `public/`, `__tests__/`, configs) |
| `api/next.config.ts` | Modificar | `transpilePackages`, rewrite de fallback do SPA em `/v2` |
| `api/lib/cifra.ts` | Modificar | Reexporta o domínio de `@cifrando/core` e mantém só o que é visual do app antigo |
| `api/jest.config.ts` | Modificar | Mapeia `@cifrando/core` para o código-fonte |
| `api/scripts/copy-app-build.mjs` | Criar | Copia `app/dist` para `api/public/v2` |
| `core/package.json`, `core/tsconfig.json`, `core/vitest.config.ts` | Criar | Pacote `@cifrando/core` |
| `core/src/chord-token.ts` | Criar | `CHORD_TOKEN_RE` |
| `core/src/classify-line.ts` | Criar | `LineType`, `classifyLine` |
| `core/src/transpose.ts` | Criar | `detectUseFlats`, `shiftNote`, `transposeChordLine` |
| `core/src/index.ts` | Criar | API pública do pacote |
| `core/src/*.test.ts` | Criar | Testes do domínio |
| `app/**` | Criar | SPA (shell, rotas, PWA) |
| `.github/workflows/ci.yml` | Criar | Typecheck, testes e build de todos os workspaces |
| `.gitignore` | Modificar | Caminhos novos (`api/...`, `app/dist`, `api/public/v2`) |
| `CLAUDE.md` | Modificar | Estrutura do monorepo e stack do app novo |

---

## Tarefa 0: Preparação

- [ ] **Passo 1:** criar a branch.

```bash
git checkout -b v2/fase-1-fundacao
```

- [ ] **Passo 2:** instalar as dependências do estado atual e confirmar que está verde antes de mexer em qualquer coisa.

```bash
npm install
npm test
npx tsc --noEmit
```

Esperado: todos os testes passam e o typecheck sai sem erro. Se algo já estiver vermelho, anote e pare: não dá para misturar falha antiga com a reorganização.

- [ ] **Passo 3:** ler a documentação local do Next 16 antes de tocar em config (regra do `AGENTS.md`). Ler pelo menos:
  - `node_modules/next/dist/docs/` → os guias de `rewrites` (em especial `fallback`), `transpilePackages` e como arquivos de `public/` são servidos.
  - Qualquer aviso de depreciação sobre `next.config.ts`.

Anote no PR o formato exato de `rewrites.fallback` dessa versão. A Tarefa 6 depende dele.

---

## Tarefa 1: Mover o Next para `api/` e criar os workspaces

**Arquivos:** tudo do Next atual → `api/`. Novo `package.json` na raiz.

- [ ] **Passo 1:** mover com `git mv` para preservar o histórico.

```bash
mkdir api
git mv app components hooks lib prisma public __tests__ api/
git mv proxy.ts next.config.ts prisma.config.ts postcss.config.mjs eslint.config.mjs jest.config.ts tsconfig.json .env.example api/
git mv package.json api/package.json
git rm --cached package-lock.json
```

O `.env` local (fora do git) também precisa ir para `api/.env`. Mova à mão e avise no PR.

- [ ] **Passo 2:** em `api/package.json`, trocar `"name": "cifrando"` por `"name": "@cifrando/api"` e adicionar o script `"build:next": "next build"` (build sem migration, para verificar localmente).

- [ ] **Passo 3:** criar o `package.json` da raiz.

```json
{
  "name": "cifrando",
  "private": true,
  "workspaces": ["core", "app", "api"],
  "scripts": {
    "dev": "concurrently -n api,app -c blue,magenta \"npm run dev -w api\" \"npm run dev -w app\"",
    "build:app": "npm run build -w app",
    "test": "npm test --workspaces --if-present",
    "typecheck": "npm run typecheck --workspaces --if-present",
    "lint": "npm run lint --workspaces --if-present"
  }
}
```

```bash
npm install -D concurrently
```

- [ ] **Passo 4:** em `api/package.json`, adicionar `"typecheck": "tsc --noEmit"`.

- [ ] **Passo 5:** atualizar o `.gitignore` da raiz para os caminhos novos: `/app/generated/prisma` → `/api/app/generated/prisma`, os três `public/sw.js`, `public/workbox-*.js`, `public/swe-worker-*.js` → prefixo `api/`, `/.next/` → `/api/.next/`. Adicionar `/app/dist` e `/api/public/v2`.

- [ ] **Passo 6:** reinstalar a partir da raiz e verificar que o app antigo continua idêntico.

```bash
rm -rf node_modules api/node_modules
npm install
npm test -w api
npm run typecheck -w api
npm run build:next -w api
```

Esperado: tudo verde, com o mesmo número de testes da Tarefa 0.

- [ ] **Passo 7:** commit.

```bash
git add -A
git commit -m "chore: move next app into api/ workspace"
```

---

## Tarefa 2: Pacote `core/` com o domínio de cifra

**Arquivos:** `core/package.json`, `core/tsconfig.json`, `core/vitest.config.ts`, `core/src/*`.

O conteúdo das funções sai de `api/lib/cifra.ts` sem mudar comportamento. Correções (ex.: preservar alinhamento quando `C` vira `C#`) ficam para a fase 2, com teste próprio.

- [ ] **Passo 1:** criar o pacote.

`core/package.json`:

```json
{
  "name": "@cifrando/core",
  "private": true,
  "type": "module",
  "exports": { ".": "./src/index.ts" },
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  }
}
```

```bash
npm install -D -w core vitest typescript
```

`core/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "isolatedModules": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

`core/vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: { include: ['src/**'], thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 } },
  },
})
```

- [ ] **Passo 2:** escrever os testes primeiro. Eles documentam o comportamento atual.

`core/src/classify-line.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { classifyLine } from './classify-line'

describe('classifyLine', () => {
  it('reconhece linha de acordes', () => {
    expect(classifyLine('Am        G      F')).toBe('chord')
  })

  it('reconhece acordes com baixo e extensões', () => {
    expect(classifyLine('G/B  Dsus4  E7  F#m')).toBe('chord')
  })

  it('reconhece letra', () => {
    expect(classifyLine('Quando eu era criança')).toBe('lyric')
  })

  it('reconhece seção entre colchetes', () => {
    expect(classifyLine('[Refrão]')).toBe('section')
  })

  it('não trata colchetes vazios como seção', () => {
    expect(classifyLine('[]')).toBe('lyric')
  })

  it('reconhece tablatura', () => {
    expect(classifyLine('E|-------0-----|')).toBe('tab')
  })

  it('reconhece comentário', () => {
    expect(classifyLine('  // capo na 2ª casa')).toBe('comment')
  })

  it('reconhece anotação de acordes entre parênteses', () => {
    expect(classifyLine('(Am  G)')).toBe('chord-annotation')
  })

  it('trata linha vazia como letra', () => {
    expect(classifyLine('')).toBe('lyric')
  })
})
```

`core/src/transpose.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { detectUseFlats, shiftNote, transposeChordLine } from './transpose'

describe('shiftNote', () => {
  it('sobe com sustenido', () => {
    expect(shiftNote('B', 1, false)).toBe('C')
    expect(shiftNote('F', 1, false)).toBe('F#')
  })

  it('desce com bemol', () => {
    expect(shiftNote('C', -1, true)).toBe('B')
    expect(shiftNote('D', -1, true)).toBe('Db')
  })

  it('aceita nota bemol na entrada', () => {
    expect(shiftNote('Bb', 2, false)).toBe('C')
  })

  it('devolve a entrada quando não é nota', () => {
    expect(shiftNote('X', 1, false)).toBe('X')
  })
})

describe('detectUseFlats', () => {
  it('usa bemol quando o tom é bemol', () => {
    expect(detectUseFlats('Bb')).toBe(true)
  })

  it('usa sustenido nos outros casos', () => {
    expect(detectUseFlats('F#m')).toBe(false)
    expect(detectUseFlats('G')).toBe(false)
    expect(detectUseFlats('')).toBe(false)
  })
})

describe('transposeChordLine', () => {
  it('não altera a linha com zero semitons', () => {
    expect(transposeChordLine('Am  G', 0, false)).toBe('Am  G')
  })

  it('transpõe raiz, qualidade e baixo', () => {
    expect(transposeChordLine('Am  G/B  Dsus4', 2, false)).toBe('Bm  A/C#  Esus4')
  })

  it('preserva os espaços entre acordes', () => {
    expect(transposeChordLine('C        G', 2, false)).toBe('D        A')
  })

  it('mantém tokens que não são acordes', () => {
    expect(transposeChordLine('C  x2', 2, false)).toBe('D  x2')
  })
})
```

- [ ] **Passo 3:** rodar e ver falhar (módulos inexistentes).

```bash
npm test -w core
```

- [ ] **Passo 4:** implementar movendo o código de `api/lib/cifra.ts`.

`core/src/chord-token.ts`:

```ts
export const CHORD_TOKEN_RE = /^[A-G][#b]?[Mmagjusdin0-9+º]*(\s*\/[A-G][#b]?[Mmagjusdin0-9+º]*)?$/
```

`core/src/classify-line.ts`: `LineType`, `TAB_LINE_RE`, `isAllChordTokens` e `classifyLine`, copiados literalmente de `api/lib/cifra.ts`, importando `CHORD_TOKEN_RE` de `./chord-token`.

`core/src/transpose.ts`: `SHARP_NOTES`, `FLAT_NOTES`, `resolveNoteIndex`, `detectUseFlats`, `shiftNote`, `shiftRootChord`, `shiftChordToken` e `transposeChordLine`, copiados literalmente, importando `CHORD_TOKEN_RE` de `./chord-token`. O ternário com `!== -1` em `resolveNoteIndex` vira early return:

```ts
function resolveNoteIndex(note: string): number {
  const sharpIndex = SHARP_NOTES.indexOf(note)
  if (sharpIndex !== -1) return sharpIndex
  return FLAT_NOTES.indexOf(note)
}
```

`core/src/index.ts`:

```ts
export { CHORD_TOKEN_RE } from './chord-token'
export { classifyLine } from './classify-line'
export type { LineType } from './classify-line'
export { detectUseFlats, shiftNote, transposeChordLine } from './transpose'
```

- [ ] **Passo 5:** rodar até ficar verde, com cobertura.

```bash
npm test -w core -- --coverage
npm run typecheck -w core
```

Esperado: todos passam e a cobertura fica em 100%. Se algum teste divergir do comportamento atual, **o teste está errado**: ajuste o teste para o comportamento real e registre a divergência no PR. A correção é da fase 2.

- [ ] **Passo 6:** commit.

```bash
git add core package.json package-lock.json
git commit -m "feat(core): extract chord parsing and transposition into @cifrando/core"
```

---

## Tarefa 3: O app antigo passa a usar `@cifrando/core`

**Arquivos:** `api/lib/cifra.ts`, `api/next.config.ts`, `api/jest.config.ts`, `api/package.json`.

- [ ] **Passo 1:** declarar a dependência.

```bash
npm install -w api @cifrando/core@*
```

Confirme que `api/package.json` ficou com `"@cifrando/core": "*"` e que `node_modules/@cifrando/core` é um link para `core/`.

- [ ] **Passo 2:** em `api/lib/cifra.ts`, apagar as definições que foram para o core e reexportar. O resto do arquivo (`THEME_COLORS`, `LineStyle`, `getLineStyle`, `CM_LINE_CLASS`, `CM_LINE_THEME_RULES`) fica, porque é visual do app antigo.

```ts
import type { LineType } from '@cifrando/core'

export { CHORD_TOKEN_RE, classifyLine, detectUseFlats, shiftNote, transposeChordLine } from '@cifrando/core'
export type { LineType } from '@cifrando/core'
```

Os 6 consumidores (`cifra-editor.tsx`, `section-checkpoints.tsx`, `viewer-fab-group.tsx`, `cifra-view-client.tsx`, `lib/pdf/cifra-document.tsx`, `lib/pdf/build-pdf-lines.ts`) continuam importando de `@/lib/cifra` sem mudança.

Os separadores `// ─── ... ───` do arquivo violam a regra de sem comentários. Remova-os junto.

- [ ] **Passo 3:** em `api/next.config.ts`, adicionar `transpilePackages: ['@cifrando/core']` no objeto `nextConfig`, no formato que a doc lida na Tarefa 0 indicar.

- [ ] **Passo 4:** em `api/jest.config.ts`, mapear o pacote para o fonte, **antes** do mapeamento `@/`:

```ts
moduleNameMapper: {
  '^@cifrando/core$': '<rootDir>/../core/src/index.ts',
  '^@/(.*)$': '<rootDir>/$1',
},
```

- [ ] **Passo 5:** verificar.

```bash
npm test -w api
npm run typecheck -w api
npm run build:next -w api
```

Esperado: os mesmos testes da Tarefa 0 passando e o build ok. Abra `npm run dev -w api`, entre numa cifra, transponha e confira que os acordes continuam destacados e transpondo igual.

- [ ] **Passo 6:** commit.

```bash
git add -A
git commit -m "refactor(api): consume chord domain from @cifrando/core"
```

---

## Tarefa 4: Scaffold do `app/`

**Arquivos:** `app/` inteiro.

- [ ] **Passo 1:** gerar com o template oficial e instalar o que falta.

```bash
npm create vite@latest app -- --template react-ts
npm install -w app react-router lucide-react @fontsource/inter @fontsource/jetbrains-mono @cifrando/core@*
npm install -D -w app tailwindcss @tailwindcss/vite vite-plugin-pwa vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Apague os arquivos de demo do template (`App.css`, `assets/react.svg`, o conteúdo de `App.tsx`, `public/vite.svg`).

- [ ] **Passo 2:** `app/package.json`: `"name": "@cifrando/app"`, scripts:

```json
"dev": "vite",
"build": "tsc -b && vite build",
"preview": "vite preview",
"test": "vitest run",
"typecheck": "tsc -b --noEmit"
```

- [ ] **Passo 3:** `app/vite.config.ts` com base `/v2/`, Tailwind, proxy da API para o Next em dev e o ambiente de teste.

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/v2/',
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://localhost:3000' } },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup-testing-library.ts'],
  },
})
```

`app/src/test/setup-testing-library.ts`:

```ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Passo 4:** tokens do visual em `app/src/styles/theme.css`, importado por `app/src/main.tsx`. As cores são as da seção Visual do spec. O escuro é o padrão e o claro segue `prefers-color-scheme` (o seletor manual de tema fica para depois).

```css
@import "tailwindcss";
@import "@fontsource/inter/400.css";
@import "@fontsource/inter/500.css";
@import "@fontsource/inter/600.css";
@import "@fontsource/jetbrains-mono/400.css";
@import "@fontsource/jetbrains-mono/700.css";

@theme {
  --color-surface: #1e1e1e;
  --color-surface-secondary: #262626;
  --color-surface-hover: #2f2f2f;
  --color-surface-active: #3a3a3a;
  --color-border: #363636;
  --color-text: #dadada;
  --color-text-muted: #b3b3b3;
  --color-text-faint: #666666;
  --color-accent: #a68af9;
  --color-interactive: #8a5cf5;
  --font-sans: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}

@media (prefers-color-scheme: light) {
  :root {
    --color-surface: #ffffff;
    --color-surface-secondary: #f6f6f6;
    --color-surface-hover: #ebebeb;
    --color-surface-active: #e0e0e0;
    --color-border: #e0e0e0;
    --color-text: #222222;
    --color-text-muted: #5c5c5c;
    --color-text-faint: #ababab;
    --color-accent: #705dcf;
  }
}

html, body, #root { height: 100%; }
body { background: var(--color-surface); color: var(--color-text); font-family: var(--font-sans); }
```

- [ ] **Passo 5:** verificar que roda.

```bash
npm run dev -w app
```

Abrir `http://localhost:5173/v2/`: página vazia em `#1e1e1e`, sem erro no console.

- [ ] **Passo 6:** commit.

```bash
git add -A
git commit -m "feat(app): scaffold vite spa with obsidian theme tokens"
```

---

## Tarefa 5: Shell do app (layout do Obsidian + rotas)

Reproduz a estrutura do protótipo aprovado. No desktop: ribbon (46px) | sidebar (256px) | área principal | status bar. No mobile: área principal + bottom tabs. O layout troca por CSS (`md:`), sem JS lendo a largura.

**Arquivos:**

| Arquivo | Conteúdo |
|---|---|
| `app/src/main.tsx` | `createRoot` + `RouterProvider` |
| `app/src/router.tsx` | `createBrowserRouter` com `basename: '/v2'` |
| `app/src/constants/navigation-items.ts` | `[{ path: '/', label: 'Biblioteca', icon: BookOpen }, { path: '/repertorios', label: 'Repertórios', icon: ListMusic }, { path: '/buscar', label: 'Buscar', icon: Search }]` |
| `app/src/components/app-shell.tsx` | grid desktop / flex mobile, `<Outlet />` |
| `app/src/components/ribbon.tsx` | coluna de ícones, só `md:` |
| `app/src/components/ribbon-button.tsx` | botão 34px com tooltip (`title`) e estado ativo via `NavLink` |
| `app/src/components/sidebar.tsx` | marca, botão "Buscar música ⌘K", grupos Biblioteca e Repertórios (vazios), só `md:` |
| `app/src/components/status-bar.tsx` | "Só neste aparelho" à esquerda, `⌘P` à direita, só `md:` |
| `app/src/components/bottom-tabs.tsx` | 3 abas de 56px, só abaixo de `md` |
| `app/src/components/empty-state.tsx` | título + texto + ação opcional |
| `app/src/routes/biblioteca/biblioteca-page.tsx` | cabeçalho + campo de busca falso que leva a `/buscar` + `EmptyState` "Biblioteca vazia" |
| `app/src/routes/repertorios/repertorios-page.tsx` | cabeçalho + `EmptyState` "Nenhum repertório ainda" |
| `app/src/routes/buscar/buscar-page.tsx` | input de busca com foco automático + texto "A busca olha primeiro na sua biblioteca e depois no Cifra Club" |
| `app/src/hooks/use-global-shortcuts.ts` | `⌘K`/`Ctrl+K` navega para `/buscar` |

- [ ] **Passo 1:** teste do shell primeiro, em `app/src/components/app-shell.test.tsx`.

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '../router'

function renderAppAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('AppShell', () => {
  it('abre na Biblioteca', () => {
    renderAppAt('/')
    expect(screen.getByRole('heading', { name: 'Biblioteca' })).toBeInTheDocument()
  })

  it('navega para Repertórios pelas abas', async () => {
    renderAppAt('/')
    await userEvent.click(screen.getAllByRole('link', { name: 'Repertórios' })[0])
    expect(screen.getByRole('heading', { name: 'Repertórios' })).toBeInTheDocument()
  })

  it('abre a busca com Ctrl+K', async () => {
    const router = renderAppAt('/repertorios')
    await userEvent.keyboard('{Control>}k{/Control}')
    expect(router.state.location.pathname).toBe('/buscar')
  })

  it('foca o campo de busca ao abrir Buscar', () => {
    renderAppAt('/buscar')
    expect(screen.getByRole('searchbox')).toHaveFocus()
  })
})
```

Para isso funcionar, `router.tsx` exporta `routes` (o array) separado de `router` (o `createBrowserRouter(routes, { basename: '/v2' })`).

- [ ] **Passo 2:** rodar e ver falhar.

```bash
npm test -w app
```

- [ ] **Passo 3:** implementar os arquivos da tabela. Referência visual: o protótipo aprovado (https://claude.ai/artifact/Fq36VCoE26EEKNC39Hpbee). Medidas que importam:
  - Ribbon com 46px de largura e botões de 34px. A sidebar tem 256px e linhas de 30px. A status bar tem 26px e texto de 11.5px.
  - Bottom tabs com 56px de altura e `padding-bottom: env(safe-area-inset-bottom)`.
  - Cores sempre pelos tokens (`bg-surface-secondary`, `text-text-faint` etc.), nunca hex no componente.
  - Ícones `lucide-react` com `strokeWidth={1.75}` e 18px.
  - `use-global-shortcuts.ts` registra o listener em `useEffect` e o remove no cleanup. O handler usa early return: `if (!(event.metaKey || event.ctrlKey)) return`, `if (event.key.toLowerCase() !== 'k') return`.

- [ ] **Passo 4:** verde.

```bash
npm test -w app
npm run typecheck -w app
```

- [ ] **Passo 5:** conferir no navegador em 1280px e 390px (DevTools): desktop mostra ribbon, sidebar e status bar sem bottom tabs; mobile mostra só o conteúdo com as bottom tabs.

- [ ] **Passo 6:** commit.

```bash
git add -A
git commit -m "feat(app): obsidian-style shell with library, setlists and search routes"
```

---

## Tarefa 6: PWA instalável e offline

**Arquivos:** `app/vite.config.ts`, `app/public/icons/*`, `app/src/register-service-worker.ts`.

- [ ] **Passo 1:** ícones. Por enquanto vêm do `api/public/icon-app.svg` atual (o ícone novo é tarefa de design separada, antes do APK da fase 4).

```bash
npm install -D -w app @vite-pwa/assets-generator
cp api/public/icon-app.svg app/public/icon.svg
npx -w app pwa-assets-generator --preset minimal-2023 public/icon.svg
```

- [ ] **Passo 2:** `VitePWA` no array `plugins` do `vite.config.ts`, com `import { VitePWA } from 'vite-plugin-pwa'`.

```ts
VitePWA({
  registerType: 'autoUpdate',
  scope: '/v2/',
  base: '/v2/',
  includeAssets: ['icon.svg'],
  manifest: {
    name: 'Cifrando',
    short_name: 'Cifrando',
    description: 'Cifras, repertórios e palco, offline.',
    lang: 'pt-BR',
    start_url: '/v2/',
    scope: '/v2/',
    display: 'standalone',
    background_color: '#1e1e1e',
    theme_color: '#262626',
    icons: [
      { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
      { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
      { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
    navigateFallback: '/v2/index.html',
    navigateFallbackDenylist: [/^\/api\//],
  },
})
```

O app antigo registra um service worker em `/`. O navegador usa o registro de escopo mais específico, então o de `/v2/` controla as páginas do app novo sem conflitar com o antigo.

- [ ] **Passo 3:** `app/src/register-service-worker.ts` chama `registerSW({ immediate: true })` de `virtual:pwa-register`, e `main.tsx` o importa. Adicione `/// <reference types="vite-plugin-pwa/client" />` em `app/src/vite-env.d.ts`.

- [ ] **Passo 4:** verificar o build e o offline.

```bash
npm run build -w app
npm run preview -w app
```

Em `http://localhost:4173/v2/`, no Chrome DevTools → Application:
- o Manifest não mostra erros e o botão de instalar aparece;
- o Service Worker aparece ativo com escopo `/v2/`;
- marcando **Offline** e recarregando, o shell abre e navegar entre as 3 abas funciona.

- [ ] **Passo 5:** commit.

```bash
git add -A
git commit -m "feat(app): installable offline pwa scoped to /v2"
```

---

## Tarefa 7: Servir o app novo pelo Next em `/v2/`

**Arquivos:** `api/scripts/copy-app-build.mjs`, `api/next.config.ts`, `api/package.json`.

- [ ] **Passo 1:** script de cópia.

```js
import { cpSync, existsSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const appBuildDirectory = fileURLToPath(new URL('../../app/dist', import.meta.url))
const publicTargetDirectory = fileURLToPath(new URL('../public/v2', import.meta.url))

if (!existsSync(appBuildDirectory)) {
  console.error('app/dist não existe. Rode npm run build:app na raiz antes.')
  process.exit(1)
}

rmSync(publicTargetDirectory, { recursive: true, force: true })
cpSync(appBuildDirectory, publicTargetDirectory, { recursive: true })
```

- [ ] **Passo 2:** scripts em `api/package.json`. O `build` (o que a Vercel roda) passa a buildar o app antes:

```json
"build:app": "npm --prefix .. run build:app && node scripts/copy-app-build.mjs",
"build": "npm run build:app && prisma migrate deploy && next build",
"build:next": "npm run build:app && next build"
```

- [ ] **Passo 3:** rewrite de fallback em `api/next.config.ts`, para rotas do SPA como `/v2/repertorios` devolverem o `index.html` quando não existir arquivo com aquele caminho. Use o formato confirmado na Tarefa 0. A forma esperada é:

```ts
async rewrites() {
  return {
    beforeFiles: [],
    afterFiles: [],
    fallback: [{ source: '/v2/:path*', destination: '/v2/index.html' }],
  }
},
```

Atenção: o `next.config.ts` exporta `withPWA({...})(nextConfig)`. O `rewrites` e o `transpilePackages` vão dentro de `nextConfig`.

- [ ] **Passo 4:** verificar com o Next de produção.

```bash
npm run build:next -w api
npm run start -w api
```

- `http://localhost:3000/` → app antigo, igual a antes.
- `http://localhost:3000/v2/` → app novo.
- `http://localhost:3000/v2/repertorios` com reload direto → app novo na aba Repertórios (não 404).
- `http://localhost:3000/v2/sw.js` → service worker do app novo.
- `http://localhost:3000/api/...` → as rotas da API continuam respondendo.

- [ ] **Passo 5:** commit.

```bash
git add -A
git commit -m "feat(api): serve the v2 spa under /v2 with spa fallback"
```

---

## Tarefa 8: CI

**Arquivo:** `.github/workflows/ci.yml`.

O pipeline de APK (emulador, keystore, release) é da fase 4. Aqui é só a garantia de que nada quebra.

- [ ] **Passo 1:**

```yaml
name: ci

on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx prisma generate
        working-directory: api
      - run: npm run typecheck
      - run: npm test
      - run: npm run build:app
```

Se algum teste da `api` precisar de banco, ele já falhava sem `DATABASE_URL` antes desta fase. Nesse caso, ou o teste usa mock (o padrão de `__tests__/api`), ou registre a pendência no PR. Não suba banco no CI nesta fase.

- [ ] **Passo 2:** push da branch e conferir o workflow verde no GitHub.

- [ ] **Passo 3:** commit (se houve ajuste).

```bash
git add .github
git commit -m "ci: typecheck, test and build all workspaces"
```

---

## Tarefa 9: Documentação do projeto

**Arquivo:** `CLAUDE.md` (do projeto).

- [ ] **Passo 1:** atualizar:
  - **Estrutura:** monorepo com `api/` (Next, API + app antigo até a fase 8), `app/` (SPA v2, Vite) e `core/` (domínio compartilhado). O spec v2 é a referência: `docs/superpowers/specs/2026-12-08-cifrando-v2-design.md`.
  - **Stack do app novo:** a lista do topo deste plano.
  - **Regra:** lógica de domínio (parser, transposição, ordenação) vive em `core/` e é usada por `app/` e `api/`. Componente React nunca reimplementa regra.
  - **Exceção ao padrão Expo** do CLAUDE.md pessoal: o APK sai do mesmo build web via Capacitor (fase 4), e o resto do padrão de release vale igual.
  - **Comandos:** `npm run dev` (api + app juntos), `npm test`, `npm run typecheck`.
  - A seção "Páginas e Rotas" atual descreve o app antigo: marcar como legado.

- [ ] **Passo 2:** commit.

```bash
git add CLAUDE.md
git commit -m "docs: document v2 monorepo structure"
```

---

## Tarefa 10: Deploy (precisa do dono do projeto)

Esta tarefa muda a infraestrutura e **não deve ser feita por agente**. Liste no PR o que o dono precisa fazer:

1. Na Vercel, em Project Settings → Build & Deployment:
   - **Root Directory:** `api`
   - **Include files outside of the Root Directory in the Build Step:** ligado (o build lê `app/` e `core/`)
2. Mover as variáveis de ambiente, se alguma depender de caminho.
3. Depois do deploy de preview, repetir a checagem da Tarefa 7 (passo 4) na URL de preview antes de dar merge.

---

## Checklist de aceite da fase

- [ ] `npm test` e `npm run typecheck` verdes na raiz; `core/` com 100% de cobertura.
- [ ] App antigo em `/` sem regressão (login, ver cifra, transpor, listas, export PDF).
- [ ] `/v2/` abre o shell com o layout do Obsidian no desktop e as bottom tabs no mobile.
- [ ] `/v2/` instala como PWA e abre offline.
- [ ] Reload direto em `/v2/repertorios` funciona em produção.
- [ ] CI verde no PR.
- [ ] Preview da Vercel validado pelo dono.
