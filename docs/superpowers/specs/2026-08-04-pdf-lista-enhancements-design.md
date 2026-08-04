# PDF Export Lista — Enhancements Design Spec

**Data:** 2026-08-04

---

## Visão Geral

Melhorias no export de PDF de listas: capa, sumário com números de página e links internos clicáveis, opção de layout single/dupla coluna, e overlay de loading com progress bar simulada.

---

## Capa (página 1)

```
[Nome da Lista]    — 28pt bold, #111827, centralizado
[X músicas]        — 14pt, #6b7280, centralizado
───────────────    — linha separadora
```

Sem logo ou branding adicional.

---

## Sumário (página 2)

```
SUMÁRIO            — 10pt bold, #6b7280, uppercase, margem inferior

1. Nome da Cifra   Artista . . . . . . . 3
2. Nome da Cifra   Artista . . . . . . . 4
```

- Cada linha é um `<Link src="#cifra-N">` que salta para a página da cifra
- Número de página à direita, alinhado
- Pontos (`.....`) preenchem o espaço entre título e número
- Página da cifra `i` = `2 + sum(páginas das cifras 0..i-1) + 1`

### Cálculo de páginas (pré-calculado)

Constantes (A4, padding 40pt, font 11pt, lineHeight 1.8):

```
LINES_PER_PAGE_SINGLE = floor((842 - 80 - 80) / (11 * 1.8)) ≈ 34
// 80pt: top+bottom padding; 80pt: cabeçalho da cifra (título+artista+meta+divisória)
// páginas seguintes da mesma cifra: floor((842 - 80) / 19.8) ≈ 38

LINES_PER_PAGE_DOUBLE ≈ 68
// duas colunas, mesma altura — primeira página ≈ 34*2, demais ≈ 38*2
```

Função:
```ts
function calculatePageMap(cifras: CifraPDFData[], columns: 1 | 2): number[]
// retorna array de page-start por cifra (base 3, pois capa=1 e toc=2)
```

---

## Layout de Colunas

### Single column (padrão)
Comportamento atual: linhas a largura total da página.

### Double column
- Cabeçalho da cifra (título, artista, tom/capo, divisória) ocupa largura total
- Linhas do conteúdo divididas ao meio por contagem: primeira metade na coluna esquerda, segunda na direita
- Gutter de 16pt entre colunas
- Âncora interna (`id="cifra-N"`) no cabeçalho da cifra para navegação do sumário

```
┌─────────────────────────────────────┐
│  Bohemian Rhapsody — Queen  Tom: Gm │  ← full-width
│  ─────────────────────────────────  │
│  Gm    F    Bb    │  Gm    F    Bb  │
│  Mama just killed  │  Didn't mean   │
└─────────────────────────────────────┘
```

---

## UI de Export

### Fluxo

```
menu 3 pontinhos → "Exportar PDF"
  → ListaExportSheet (bottom sheet)
    → toggle 1 coluna / 2 colunas
    → botão "Exportar"
      → ListaExportProgress (overlay full-screen, não-dismissível)
        → fetch /api/listas/[id]
        → downloadListPDF({ cifras, listName, columns })
        → download → overlay fecha
```

### ListaExportSheet

Bottom sheet (mobile e desktop) com:
- Título "Exportar PDF"
- Toggle `1 coluna` / `2 colunas` (botões pill, seleção única)
- Botão primário "Exportar"

### ListaExportProgress

Overlay full-screen não-dismissível:

```
[Nome da Lista]     — 16pt bold
Exportando PDF      — 12pt, cinza

████████░░░░░░  55%  — progress bar + percentual

Gerando cifras…     — status text
```

**Progresso simulado em 3 fases:**
- 0–10%: "Preparando…" (imediato)
- 10–90%: "Gerando cifras…" (~2%/100ms, proporcional a `cifras.length`)
- 90–100%: "Finalizando…" (durante `toBlob()`)
- Download → overlay fecha

---

## Arquitetura

### Arquivos modificados

**`lib/pdf/cifra-document.tsx`**
- Adicionar `calculatePageMap(cifras, columns): number[]`
- Adicionar `CoverPage({ listName, songCount })` — componente `<Page>` da capa
- Adicionar `TocPage({ cifras, pageMap })` — componente `<Page>` do sumário
- Adicionar prop `columns: 1 | 2` no `CifraPDFPages` — divide linhas ao meio quando `columns === 2`
- Adicionar `id="cifra-N"` no cabeçalho de cada `CifraPDFPages` para âncoras internas

**`lib/pdf/export-pdf.tsx`**
- `downloadListPDF` passa a aceitar `{ cifras: CifraPDFData[], listName: string, columns: 1 | 2 }`
- Monta `<Document>` com `CoverPage` + `TocPage` + `CifraPDFPages[]`
- Passa `pageMap` calculado para `TocPage`

**`app/app/_components/lista-card.tsx`**
- Gerencia estado de export: `exportState: null | 'sheet' | { columns: 1 | 2 }`
- `null` → nada aberto
- `'sheet'` → renderiza `ListaExportSheet`
- `{ columns }` → renderiza `ListaExportProgress`
- "Exportar PDF" no menu seta `exportState = 'sheet'`
- Remove lógica de fetch e `exportingPDF` state — delegada para `ListaExportProgress`

### Arquivos novos

**`app/app/_components/lista-export-sheet.tsx`**
Props: `{ listName: string; onConfirm: (columns: 1 | 2) => void; onClose: () => void }`
- Toggle de colunas (estado local, padrão `1`)
- Botão "Exportar" chama `onConfirm(columns)` — lista-card.tsx transiciona para progress

**`app/app/_components/lista-export-progress.tsx`**
Props: `{ listaId: string; listName: string; columns: 1 | 2; onClose: () => void }`
- Monta ao aparecer: inicia fetch + progress simulation
- Ao concluir: chama `downloadListPDF` e chama `onClose`

---

## Fora do Escopo

- Paginação real (two-pass render)
- Logo/branding na capa
- Personalização de cores do PDF
- Exportar lista de uma página de detalhes de lista
