# Cifrando v2 — Fase 2: Biblioteca offline + Cifra Club

> **Para agentes:** use superpowers:executing-plans. Os passos usam checkbox (`- [ ]`).

**Spec:** `docs/superpowers/specs/2026-12-08-cifrando-v2-design.md` (seções Busca universal, Viewer de cifra, Offline-first, Cifras do Cifra Club).

**Objetivo:** dá para usar no lugar do Cifra Club. Buscar uma música, abrir, tocar com tom, capo, colunas, fonte, rolagem automática e diagramas, salvar com 1 toque e abrir de novo depois, offline.

**Fora desta fase:** conta e sync (fase 5), repertórios e palco (fase 3), edição/fork (fase 6), atualizar do Cifra Club.

**Arquitetura:**
- **Banco local:** IndexedDB via Dexie (`app/src/database/`). A UI lê com `useLiveQuery`, então salvar ou mudar preferência re-renderiza sozinho, sem estado duplicado.
- **Domínio em `core/`:** tudo que é regra de cifra (transposição alinhada, tom, simplificação, blocos/seções, acordes usados, formas de violão, normalização de busca) entra no `core/` com 100% de cobertura.
- **Rede:** o app chama só `GET /api/search/cifra-club` e `GET /api/import/cifra-club`, que já existem. Nada do conteúdo vai para o Postgres.

## Regras globais

As mesmas da fase 1 (ver `CLAUDE.md`): um componente por arquivo, sem `else`, sem comentários, tokens de cor, `_components/` por rota, mobile first.

---

## Modelo local (Dexie)

```ts
type LibrarySong = {
  id: string                 // crypto.randomUUID()
  sourceUrl: string          // índice único: uma música do Cifra Club entra uma vez
  title: string
  artist: string
  originalKey: string
  content: string
  origin: 'import'
  savedAt: number
}

type SongPreference = {
  songId: string             // chave primária
  transposeOffset: number
  capo: number
  fontSize: number
  columns: 'one' | 'two' | 'auto'
  simplify: boolean
  scrollSpeed: number
}
```

As preferências valem também para a prévia de uma música ainda não salva (chave = `sourceUrl`). Ao salvar, elas migram para o `id`.

## Rotas

| Rota | Tela |
|---|---|
| `/` | Biblioteca (lista local) |
| `/buscar` | Busca universal (local + Cifra Club) |
| `/musica/:songId` | Viewer de música salva |
| `/cifra-club/:artistSlug/:songSlug` | Prévia de música do Cifra Club, com **Salvar** |

---

## Tarefa 1: Domínio no `core/`

Cada arquivo com teste ao lado, TDD. Cobertura de 100% continua obrigatória.

| Arquivo | Funções |
|---|---|
| `core/src/transpose.ts` | `transposeChordLine` passa a **preservar o alinhamento**: quando um acorde cresce (C → C#), consome espaço à direita em vez de empurrar a linha toda; mantém pelo menos 1 espaço entre acordes. Nova `transposeChord(chord, semitones, useFlats)` |
| `core/src/key.ts` | `transposeKey(key, semitones)` escolhe bemol ou sustenido pelo tom de destino (F, Bb, Eb, Ab, Db, Gb e menores relativos usam bemol); `shouldUseFlatsForKey(key)` |
| `core/src/simplify-chord.ts` | `simplifyChord(chord)`: mantém raiz e menor, remove extensões e baixo (`Am7(9)` → `Am`, `G/B` → `G`, `A7sus4` → `A`) |
| `core/src/sheet.ts` | `splitSheetIntoBlocks(content)`: blocos separados por linha vazia ou por seção; `listSections(content)`; `listChords(content)`: acordes únicos na ordem em que aparecem |
| `core/src/render-line.ts` | `renderSheetLine(line, options)`: devolve `{ type, text }` aplicando transposição (tom − capo) e simplificação só em linha de acorde |
| `core/src/guitar-shape.ts` | `findGuitarShape(chord)`: tabela de formas abertas comuns + formas móveis com pestana nas regras E e A para maior, menor, 7 e m7; devolve `{ frets: number[], baseFret }` ou `null` |
| `core/src/normalize-search-text.ts` | `normalizeSearchText(text)`: minúsculas, sem acento |
| `core/src/cifra-club-url.ts` | `buildCifraClubUrl(artistSlug, songSlug)` e `parseCifraClubPath(url)` |

## Tarefa 2: Banco local

- `npm install -w app dexie dexie-react-hooks` e `npm install -D -w app fake-indexeddb`
- `app/src/database/cifrando-database.ts`: classe Dexie `cifrando`, versão 1, tabelas `songs` (`id, &sourceUrl, title, savedAt`) e `preferences` (`songId`).
- `app/src/database/songs-repository.ts`: `saveImportedSong`, `deleteSong`, `findSongById`, `findSongBySourceUrl`.
- `app/src/database/preferences-repository.ts`: `readPreference` (com defaults), `updatePreference`, `movePreference(fromKey, toKey)`.
- `app/src/constants/default-preference.ts`.
- Testes com `fake-indexeddb/auto` no setup.

## Tarefa 3: Cliente do Cifra Club

- `app/src/services/cifra-club-api.ts`: `searchCifraClub(query, signal)` e `importCifraClubSong(url, signal)`. Lança `OfflineError` quando a rede falha, para a UI dizer "sem conexão".
- `app/src/hooks/use-cifra-club-search.ts`: debounce de 250ms, cancela a requisição anterior (`AbortController`), estados `idle | loading | results | offline | error`.
- Testes com `fetch` mockado.

## Tarefa 4: Busca universal

- Seção **Na sua biblioteca** (instantânea, `normalizeSearchText` sobre título + artista + conteúdo) e seção **No Cifra Club**.
- Linha do Cifra Club: tocar abre a prévia; botão **Salvar** importa e grava sem abrir; se já está salva, mostra "Salva".
- Offline: "Sem conexão. Sua biblioteca continua disponível acima."
- O texto da busca fica na URL (`?q=`), assim voltar da prévia mantém a busca.

## Tarefa 5: Viewer

Componentes em `app/src/components/song-viewer/` (usado pela música salva e pela prévia):

- `song-viewer.tsx`: cabeçalho, barra de controles fixa, chips de seção, folha.
- `song-controls.tsx`: Tom −/+, Capo −/+, fonte (slider 12–26), colunas 1 / 2 / auto, Simplificar, Rolagem (play/pausa + velocidade 0,5× a 2,5×).
- `song-sheet.tsx`: renderiza blocos com `break-inside: avoid`; colunas auto = 2 quando a largura comporta 2 colunas de ~46ch na fonte atual (`ResizeObserver`).
- `chord-diagram.tsx` (SVG) e `chord-diagram-popover.tsx`: tocar num acorde mostra a forma de violão.
- `use-auto-scroll.ts`: `requestAnimationFrame`, para no fim, pausa se o usuário rolar com o dedo.
- Rotas: `routes/musica/musica-page.tsx` (lê do Dexie; botão Remover com confirmação na própria tela) e `routes/cifra-club/cifra-club-page.tsx` (importa ao abrir, mostra **Salvar**; ao salvar navega para `/musica/:id` com `replace`).
- Preferências gravadas no Dexie a cada mudança (sem debounce: é local).

## Tarefa 6: Biblioteca, sidebar, painel e status bar

- Biblioteca: lista de músicas salvas (título, artista, tom atual), ordenada por título.
- Sidebar (desktop): lista das músicas, com a aberta em destaque.
- Painel direito (desktop, só no viewer, recolhível): Detalhes (tom original, tocando, capo, origem) e Acordes (diagramas com as formas considerando capo).
- Status bar: com música aberta mostra `Tom`, `Capo` e colunas, clicáveis.

## Tarefa 7: Verificação real

- Subir `npm run dev` e testar contra o Cifra Club de verdade: buscar, abrir prévia, salvar, transpor, 2 colunas, diagrama.
- Derrubar o servidor e confirmar que a biblioteca e a música salva abrem offline.
- Conferir 390px e desktop.

## Aceite

- [ ] `npm test`, `npm run typecheck`, `npm run lint` verdes; `core/` 100%.
- [ ] Buscar → abrir → salvar → reabrir offline funciona com o Cifra Club real.
- [ ] Tom, capo, colunas, fonte, simplificar e rolagem funcionam e ficam salvos por música.
- [ ] Prévia não salva não deixa nada no banco local.
