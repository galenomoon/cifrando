# PDF Export — Design Spec

**Data:** 2026-08-04

---

## Visão Geral

Exportação de cifras individuais e listas completas em PDF, gerado client-side via `@react-pdf/renderer`. O PDF tem visual limpo e minimalista (fundo branco, fonte mono, acordes em azul bold).

---

## Entry Points

| Contexto | Tom exportado | Como disparar |
|---|---|---|
| Card da cifra (menu 3 pontinhos) | Tom original | Opção "Exportar PDF" no menu |
| View da cifra (`/app/[id]`) | Tom atual (offset aplicado) | Botão no FAB group |
| Dashboard list export | Tom original | Botão "Exportar lista" no header do dashboard → modal de seleção |

---

## Layout do PDF

### Por cifra

```
[Título]          — bold, 18pt, preto
[Artista]         — regular, 12pt, cinza
Tom: Am  Capo: 2  — regular, 10pt, cinza (capo omitido se capo === 0)

─────────────────────────────────────

Linha de acorde   — Roboto Mono, bold, #2DDBFE
Linha de letra    — Roboto Mono, regular, preto
[Seção]           — Roboto Mono, bold, cinza, 10pt
```

- Fonte: Roboto Mono registrada via Google Fonts CDN
- Quebra de página automática (react-pdf gerencia)
- Na exportação de lista: cada cifra começa em nova página; sem capa ou índice

---

## Exportação de Lista

1. Usuário clica em "Exportar lista" no header do dashboard
2. Abre modal (desktop) / drawer (mobile) com todas as cifras listadas
3. Todas marcadas por padrão com checkbox
4. Usuário pode desmarcar individualmente
5. Botão "Exportar PDF" gera um único arquivo `.pdf` com todas as cifras selecionadas, cada uma em nova página, no tom original

---

## Arquitetura

### Arquivos novos

**`lib/pdf/cifra-document.tsx`**
Componente `<CifraPDFDocument>` — recebe `cifra: Cifra` e `transposeOffset: number` (padrão 0). Itera as linhas do `content`, aplica `classifyLine()` e `transposeChordLine()` quando necessário, renderiza o `<Document>` do react-pdf com o layout definido.

**`lib/pdf/export-pdf.ts`**
- `downloadCifraPDF(cifra, offset?)` — gera blob do PDF de uma cifra e dispara download
- `downloadListPDF(cifras[])` — gera blob com N cifras (offset 0 para todas) e dispara download

### Arquivos modificados

- `app/app/_components/cifra-card.tsx` — adiciona opção "Exportar PDF" no menu de 3 pontinhos
- `app/app/[id]/_components/viewer-fab-group.tsx` — adiciona ícone de export no FAB group
- `app/app/page.tsx` ou componente de header do dashboard — adiciona botão "Exportar lista"

### Arquivo novo (UI)

**`app/app/_components/export-list-modal.tsx`**
Modal (desktop) / drawer (mobile) com:
- Lista de cifras com checkbox
- Todas selecionadas por padrão
- Botão "Exportar PDF" que chama `downloadListPDF`
- Estado de loading enquanto gera o PDF

---

## Dependência

```
@react-pdf/renderer
```

Instalada como produção. Geração 100% client-side — nenhuma rota de API necessária.

---

## Fora do Escopo

- Capa ou índice na exportação de lista
- Export de cifras de outros usuários
- Geração server-side
- Impressão via `window.print()`
