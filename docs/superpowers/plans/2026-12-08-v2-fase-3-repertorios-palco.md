# Cifrando v2 — Fase 3: Repertórios + Modo Palco

> **Para agentes:** use superpowers:executing-plans. Os passos usam checkbox (`- [ ]`).

**Spec:** seções "Repertório (o centro do produto)" e "Modo Palco".

**Objetivo:** montar o show e tocar o show. Numa apresentação, ir para a próxima música com swipe, toque na borda, seta ou pedal Bluetooth, sem sair da tela e sem esperar nada carregar.

**Fora desta fase:** compartilhar repertórios (fase 7), duração estimada das músicas.

## Modelo local (Dexie, versão 2)

```ts
type Setlist = {
  id: string
  name: string
  eventDate: string | null       // 'AAAA-MM-DD'
  notes: string
  createdAt: number
  updatedAt: number
}

type SetlistItem = {
  id: string
  setlistId: string
  position: string               // chave fracionária: reordenar não reescreve os outros itens
  kind: 'song' | 'break'
  songId: string | null
  label: string                  // texto da divisória
  note: string                   // nota curta do item
  transposeOverride: number | null  // tom deste show; null = tom salvo na música
}
```

Índices: `setlists: id, updatedAt` e `setlistItems: id, setlistId, songId, [setlistId+position]`.

**Regras:**
- Remover uma música da biblioteca também a remove dos repertórios. A confirmação diz em quantos ela está.
- Uma música entra uma vez por repertório. Adicionar de novo avisa "já está".
- No contexto de um repertório, o controle **Tom** muda o **tom do show** (o item). Capo, fonte e colunas continuam sendo da música.

## Domínio no `core/` (100% de cobertura)

- `fractional-index.ts`: `generatePositionBetween(before, after)`, que gera chaves que ordenam lexicograficamente, e `generatePositionAfter(last)`.
- `setlist.ts`: `resolveShowTransposeOffset(transposeOverride, songTransposeOffset)`, `numberSetlistSongs(items)` (numeração que ignora as divisórias), `findNeighborSongItems(items, itemId)` (anterior e próxima música, pulando divisórias) e `describeUpcoming(items, index)` (o que vem depois: música ou divisória seguida de música).

## Telas

| Rota | Tela |
|---|---|
| `/repertorios` | Cards dos repertórios + "Novo repertório" |
| `/repertorios/:setlistId` | Montagem: nome e data editáveis, **Tocar**, + Música, + Divisória, Duplicar, Apagar; itens com arrastar, número, nota, tom do show (−/+), remover |
| `/repertorios/:setlistId/musica/:itemId` | Viewer da música no contexto do show: barra "‹ anterior · Nome do show · 3 de 8 · próxima ›", PageUp/PageDown navegam |
| `/palco/:setlistId/:itemIndex` | Modo Palco, fora do shell, tela cheia |

- **Adicionar músicas:** "+ Música" abre `/buscar?repertorio=:id`. Cada resultado ganha "+ Repertório": um toque adiciona ao fim (e salva antes, se vier do Cifra Club). O topo da busca diz "Adicionando a X · Concluir".
- **No viewer de uma música salva:** botão "+ Repertório" abre um seletor (dialog no desktop, bottom sheet no celular) com os repertórios e "Novo repertório".
- **Sidebar:** lista dos repertórios.

## Modo Palco

- Fundo preto puro, acordes no accent em negrito, sem chrome. Wake lock enquanto aberto; tela cheia quando o navegador permitir.
- **Navegação:** setas, PageUp/PageDown e espaço (pedais Bluetooth); swipe horizontal; toque nos 30% da esquerda/direita. Esc sai.
- **Pré-render:** a música anterior e a próxima ficam montadas (invisíveis) para a troca ser instantânea.
- **Auto-fit:** escolhe colunas (1–3) e o maior tamanho de fonte (34 a 14px) em que a música cabe sem rolar; se não couber em nenhum, usa 14px e deixa rolar.
- **Rodapé:** `3/8 · nota do item · Próxima: Nome (Tom)`. Botões: lista do show (pula para qualquer item) e ajustes (tom do show −/+, tamanho −/+ sobre o auto-fit, sair).
- **Divisória:** tela de respiro com o nome ("Set 2") e "toque para seguir".

## Abas (desktop)

Barra de abas no topo da área principal, como no Obsidian: cada música aberta vira uma aba (título + fechar). Abrir a mesma música reaproveita a aba. Estado guardado no `localStorage` (conveniência por aparelho).

## Testes

- `core/`: fracionário (ordem estável em inserções repetidas no começo, meio e fim), regras do repertório.
- `app/`: criar repertório, adicionar pela busca, divisória, tom do show, reordenar via teclado (dnd-kit tem sensor de teclado), remover música com cascata, navegação no viewer em contexto, palco (setas, divisória, lista, sair, wake lock opcional).

## Aceite

- [ ] Montar um show de 8 músicas com 2 divisórias em menos de 1 minuto partindo da busca.
- [ ] No palco, trocar de música é instantâneo por teclado, toque e swipe.
- [ ] Tudo funciona offline.
- [ ] `npm test`, `typecheck`, `lint` verdes; `core/` 100%.
