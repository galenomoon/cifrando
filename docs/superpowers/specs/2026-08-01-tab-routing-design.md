# Tab Routing — Cifrando

**Data:** 2026-08-01
**Status:** Aprovado

---

## Objetivo

Converter a navegação por tabs do dashboard de estado React para rotas dedicadas no Next.js, corrigindo deep links, histórico do navegador e back buttons inconsistentes.

---

## Estrutura de Rotas

Usa **route group** `(tabs)` — pasta sem impacto na URL — para isolar o layout do bottom nav das páginas de detalhe.

```
app/app/
├── (tabs)/
│   ├── layout.tsx              → layout com header + BottomNav
│   ├── cifras/page.tsx         → /app/cifras
│   ├── listas/page.tsx         → /app/listas
│   ├── buscar/page.tsx         → /app/buscar
│   └── configuracoes/page.tsx  → /app/configuracoes
├── listas/[id]/                → /app/listas/[id]  (sem bottom nav)
├── [id]/                       → /app/[id]          (sem bottom nav)
├── [id]/edit/                  → /app/[id]/edit      (sem bottom nav)
├── new/                        → /app/new            (sem bottom nav)
└── page.tsx                    → redirect para /app/cifras
```

Páginas dentro de `(tabs)/` herdam o layout com bottom nav. Páginas fora (detalhe de lista, view/edit de cifra, nova cifra) têm seus próprios headers e não herdam o bottom nav.

---

## Layout das Tabs — `(tabs)/layout.tsx`

Server Component. Renderiza:
1. **Header global** — botão "Nova Cifra" (Link para `/app/new`) + botão avatar (placeholder)
2. `{children}` — conteúdo da tab ativa
3. `<BottomNav />` — Client Component fixo no bottom

O layout não faz auth — o middleware existente já protege `/app/**`.

---

## BottomNav — `_components/bottom-nav.tsx`

Client Component. Usa `usePathname()` para determinar tab ativa. Quatro destinos via `<Link>` (não `router.push`, para habilitar prefetch):

| Tab | Pathname | Ícone |
|---|---|---|
| home | `/app/cifras` | RiHomeFill |
| lists | `/app/listas` | HiFolder |
| search | `/app/buscar` | RiSearch2Line |
| settings | `/app/configuracoes` | RiSettingsFill |

Tab ativa: `pathname.startsWith(tabPath)`.

---

## Estado por Página

### `/app/cifras` — CifrasClient

`(tabs)/cifras/page.tsx` (Server Component):
- Busca `user` e `cifras` via Prisma (mesma query do `app/app/page.tsx` atual)
- Renderiza `<CifrasClient user={user} cifras={cifras} />`

`_components/cifras-client.tsx` (novo Client Component — substitui a parte de cifras do `AppClient`):
- Gerencia `cifras` state com `deleteCifra` e `toggleCifraPublic`
- Renderiza `<CifrasTab cifras={cifras} username={user.username} onDelete={deleteCifra} onTogglePublic={toggleCifraPublic} />`

### `/app/listas` — ListasClient

`(tabs)/listas/page.tsx` (Server Component):
- Busca `listas` via Prisma
- Renderiza `<ListasClient listas={listas} />`

`_components/listas-client.tsx` (novo Client Component — substitui a parte de listas do `AppClient`):
- Gerencia `listas` state com `createLista`, `renameLista`, `deleteLista`
- Renderiza `<ListasTab listas={listas} onCreate={createLista} onRename={renameLista} onDelete={deleteLista} />`

### `/app/buscar` e `/app/configuracoes`

Pages simples que renderizam `<ComingSoon>` com título e descrição.

---

## Remoção de AppClient

`app/app/_components/app-client.tsx` é **deletado**. Suas responsabilidades são absorvidas por:
- Layout `(tabs)/layout.tsx` — shell visual
- `CifrasClient` — estado de cifras
- `ListasClient` — estado de listas
- `BottomNav` — navegação

---

## Simplificações em Cascata

Com cada tab sendo uma página separada, a sincronização cross-tab via callbacks desaparece:

- `AddToListaSheet.onCreateLista` prop **removida** — ao navegar para `/app/listas`, a página busca dados frescos
- `CifrasTab.onCreateLista` prop **removida** (idem)
- `AppClient` referências nos tipos **removidas**

---

## Back Buttons

| Página | Antes | Depois |
|---|---|---|
| `/app/listas/[id]` | `router.back()` | `router.push('/app/listas')` |
| `/app/[id]` (view) | `href="/app"` | `href="/app/cifras"` |
| `/app/new` (editor) | `href="/app"` | `href="/app/cifras"` |
| `/app/[id]/edit` | `href="/app"` | `href="/app/cifras"` |

`/app/page.tsx` passa a ser um redirect `permanente` para `/app/cifras` (preserva URLs antigas).

---

## Fora do Escopo

- Animações de transição entre tabs
- Prefetch de dados das tabs vizinhas
- Persistência da tab ativa entre sessões
