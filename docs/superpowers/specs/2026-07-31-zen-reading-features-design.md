# Zen Reading Features — Design Spec

**Data:** 2026-07-31  
**Escopo:** Melhorias de leitura e ergonomia para todas as páginas `/app`

---

## 1. Zen Margins

### Objetivo
Em viewports muito horizontais, o conteúdo fica centralizado com largura máxima confortável ao invés de se esticar full-width.

### Comportamento
- Wrapper `max-w-4xl` (896px) + `mx-auto w-full` aplicado no conteúdo interno de cada página `/app`
- O `<header>` permanece full-width (fora do wrapper)
- Em viewports menores que 896px não há efeito visual — comportamento idêntico ao atual
- Páginas afetadas: `AppClient` (dashboard), `CifraPageClient` (editor), `CifraViewClient` (view)

### Implementação
Cada página envolve seu conteúdo scrollável em um `<div className="max-w-4xl mx-auto w-full">`. O header e footers fixos (toolbar de acordes, bottom nav mobile) ficam fora do wrapper e continuam full-width.

---

## 2. Auto-hide Header

### Objetivo
Maximizar área de leitura/edição escondendo o header ao rolar para baixo e revelando ao rolar para cima.

### Comportamento
- Scroll para baixo (>10px): header desliza para cima (`translateY(-100%)`)
- Scroll para cima: header retorna
- Threshold de 10px evita tremor em micro-scrolls
- Transição `transition-transform duration-200 ease-in-out`
- Header usa `position: sticky top-0 z-10`
- Páginas afetadas: `CifraPageClient` (editor), `CifraViewClient` (view)
- `AppClient` (dashboard) **não** tem auto-hide — conteúdo curto, não faz sentido

### Hook
`useScrollDirection(): 'up' | 'down'` — hook reutilizável em `hooks/use-scroll-direction.ts`. Usa `addEventListener('scroll', ...)` com cleanup no unmount.

---

## 3. Auto-scroll com Controle Flutuante

### Objetivo
Permitir leitura hands-free enquanto toca violão, com velocidade ajustável.

### Comportamento — Estado inicial
Botão `⏩` pequeno no header da view (ao lado dos controles existentes). No editor em preview mode também aparece.

### Comportamento — FAB ativo
Ao clicar no botão do header:
1. Botão do header some
2. Aparece um FAB redondo (60px) fixo no canto `bottom: 24px, left: 24px`
3. FAB mostra ícone de play/pause conforme estado

### Comportamento — Menu do FAB
Ao clicar no FAB, ele expande 3 botões radiais acima:
- **Velocidade:** dois botões `−` / `+` com label do nível atual (`0.5×`, `1×`, `1.5×`, `2×`, `2.5×`) — 5 níveis
- **Play/Pause:** alterna o scroll
- **Fechar (`✕`):** FAB some, botão retorna ao header, scroll para

### Implementação do scroll
`requestAnimationFrame` loop com `window.scrollBy(0, speed)` onde `speed` mapeia os 5 níveis para px/frame (`0.3`, `0.6`, `1.0`, `1.5`, `2.2`). Pausar cancela o RAF. Ao atingir o final da página, para automaticamente.

### Componentes
- `AutoScrollFab` — componente em `app/app/[id]/_components/auto-scroll-fab.tsx`
- Recebe: `onClose(): void`

---

## 4. Checkpoints de Seção no Header

### Objetivo
Navegação rápida entre seções da cifra (`[Intro]`, `[Verso]`, `[Refrão]`) diretamente do header.

### Comportamento
- O `content` é parseado para extrair linhas do tipo `section` em ordem
- Chips horizontais scrolláveis aparecem no header da view, abaixo dos controles (segunda linha do header)
- Só renderiza se houver pelo menos 1 seção no conteúdo
- Clicar num chip faz scroll suave até o elemento correspondente
- Chip da seção visível atualmente é destacado (cor âmbar)

### Implementação
- Cada linha `section` no `<pre>` recebe um `id` derivado do texto: `[Intro]` → `id="section-intro"`
- IntersectionObserver rastreia qual seção está visível para highlight do chip ativo
- Chips ficam numa `<div className="overflow-x-auto flex gap-2 ...">` no header
- Componente: `SectionCheckpoints` em `app/app/[id]/_components/section-checkpoints.tsx`

---

## 5. Preview Mode no Editor

### Objetivo
Visualizar a cifra em modo leitura sem salvar, com todos os recursos de leitura ativos (auto-scroll, checkpoints).

### Comportamento
- Botão `Visualizar` no header do editor (`CifraPageClient`)
- Estado local `previewMode: boolean` — alterna entre editor e preview
- No modo preview:
  - Renderiza `CifraViewClient` inline com os dados atuais (não salvos)
  - Banner fixo no topo: `Modo preview — não salvo` + botão `← Editar`
  - Auto-scroll e checkpoints funcionam normalmente
- Ao fechar preview: retorna ao editor com estado preservado (sem perda de conteúdo)
- Sem navegação de rota — toggle de state puro

### Dados passados para preview
Todos os campos do estado atual: `title`, `artist`, `key`, `capo`, `isPublic`, `content`. `isOwner` sempre `false` no preview (esconde botão "Editar" dentro da view).

---

## Arquivos a criar/modificar

| Arquivo | Operação |
|---|---|
| `hooks/use-scroll-direction.ts` | criar |
| `app/app/[id]/_components/auto-scroll-fab.tsx` | criar |
| `app/app/[id]/_components/section-checkpoints.tsx` | criar |
| `app/app/_components/app-client.tsx` | modificar (zen margins) |
| `app/app/_components/cifra-page-client.tsx` | modificar (zen margins, auto-hide header, preview mode) |
| `app/app/[id]/_components/cifra-view-client.tsx` | modificar (zen margins, auto-hide header, auto-scroll, checkpoints) |
