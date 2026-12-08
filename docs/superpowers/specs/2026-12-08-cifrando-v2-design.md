# Cifrando v2 — Design Spec

**Data:** 2026-12-08
**Status:** Rascunho para revisão

---

## Visão

Tudo que o Cifra Club faz, só que mais rápido, sem anúncios e sem telas de carregamento. Em cima disso, duas coisas que ele não faz: **editar uma cifra** (a edição vira um fork seu) e **compor do zero**. O centro do produto é o **repertório**: montar o show e tocar o show.

Dois ambientes, com o mesmo conteúdo:

| Ambiente | Pergunta que responde | Prioridade |
|---|---|---|
| **Palco** (performance ao vivo) | "Qual a próxima música e em que tom?" | Zero toques desnecessários, leitura à distância, nada de travar |
| **Estúdio** (composição) | "Como eu escrevo / ajusto essa cifra?" | Editor rápido como um arquivo de texto |

Inspiração: **Obsidian**. Biblioteca local que é sua (um "vault"), sincronização opcional, quick switcher, abas, painel lateral, status bar e uma interface que some para o conteúdo aparecer.

### Queixas do app atual → resposta do v2

| # | Queixa | Resposta |
|---|---|---|
| 1 | Login toda hora | Login opcional. Quando acontece, é uma vez só: sessão deslizante de 1 ano que nunca expira com uso |
| 2 | Muito loading | Offline-first: toda leitura vem do IndexedDB local. A rede só serve para sincronizar e buscar no Cifra Club |
| 3 | UX poluída, cores ruins | Visual novo: monocromático, um único accent e tipografia como hierarquia |
| 4 | Não dá para pular de música no show | Modo Palco: swipe, toque nas bordas ou pedal BT vão para a próxima. A música seguinte já está pré-renderizada |
| 5 | Muitos cliques | Busca universal como porta de entrada, ações a 1 toque e paleta de comandos |
| 6 | Sem 2 colunas | Layout 1 / 2 colunas / auto (encaixa na tela), salvo por música |

---

## Decisões de arquitetura

| Decisão | Escolha | Por quê |
|---|---|---|
| Stack do cliente | **Vite + React 19 + TS + Tailwind v4**, SPA sem SSR | Offline-first não combina com SSR/RSC. CSS columns e CodeMirror são nativos da web |
| PWA | `vite-plugin-pwa` (Workbox, precache do app shell inteiro) | O app abre sem rede desde a 2ª visita |
| APK | **Capacitor** no mesmo build | Exceção registrada à regra "Expo para Android": o núcleo do app é renderização de texto. O resto do padrão (keystore fixa, CI, smoke test, release pública) continua valendo |
| Armazenamento local | **IndexedDB via Dexie** + `useLiveQuery` | A UI lê direto do banco local e re-renderiza quando ele muda |
| Sync | Outbox + pull incremental por cursor (detalhes abaixo) | Simples, e suficiente para um usuário com vários dispositivos |
| Backend | O Next.js atual enxugado para **só API** + Prisma + Postgres | Mantém contas e dados existentes |
| Repo | Monorepo com workspaces (igual ao gym-tracker) | — |

### Estrutura do monorepo

```
api/     Next.js só como backend: route handlers + Prisma; serve o build do app/ como estático em /
app/     SPA nova (Vite) + projeto Capacitor (android/ gerado, nunca editado à mão)
core/    pacote compartilhado: parser de cifra, transposição, acordes, tipos e schemas zod do sync
```

### Exceção consciente à regra "frontend sem regra de negócio"

Offline-first obriga o cliente a saber transpor, classificar linhas e ordenar o repertório sem o servidor. Para não duplicar regra, essa lógica sai de `lib/cifra.ts` e vai para `core/`, que é usado pelos dois lados. O servidor continua sendo a autoridade em validação, permissão e resolução de conflito. Componentes React continuam sem regra: chamam funções de `core/`.

---

## Modelo mental do usuário

```
Biblioteca  ─ tudo que eu tenho no dispositivo
 ├─ Importadas   (do Cifra Club, somente leitura, mas com minhas preferências de tom, capo, colunas…)
 ├─ Minhas versões (forks de importadas)          ← exige login
 └─ Composições  (criadas do zero)                ← exige login

Repertórios ─ listas ordenadas de músicas, com divisórias de set e notas
              podem ser compartilhados com amigos (cada membro: edita ou só lê) ← exige login
```

**Login obrigatório só para criar conteúdo autoral** (fork ou composição) **e para compartilhar repertórios**. Buscar, importar, ajustar tom e montar repertórios funcionam anônimos e ficam no dispositivo. No primeiro login, tudo que é local sobe para a conta, sem perguntar.

Quando a pessoa anônima toca em "Editar" ou "Nova composição", abre um bottom sheet de login/cadastro **ali mesmo**. Depois de logar, a ação continua de onde parou (o fork é criado e o editor abre), sem navegação perdida.

---

## Telas e navegação

Breakpoint `md` (768px) igual ao atual.

### Shell (desktop)

```
┌──────┬─────────────────────┬───────────────────────────────────────┬──────────┐
│ ribb │  Biblioteca         │  [ Wonderwall ×][ Tempo Perdido ×]    │ Detalhes │
│  on  │  ⌕ filtrar          │                                       │  Tom  G  │
│  ♪   │  ▸ Importadas  124  │   Wonderwall — Oasis                  │  Capo 2  │
│  ☰   │  ▸ Minhas ver.  8   │                                       │  Acordes │
│  ⌕   │  ▸ Composições  3   │   [Intro]                             │  ▦ ▦ ▦   │
│      │  ─ Repertórios ──── │   Em7   G   Dsus4   A7sus4            │          │
│  ⚙   │   Show 14/12  ●     │   Today is gonna be the day           │ Aparece  │
│      │   Ensaio              │                                       │ em:      │
│      │                     │                                       │ Show 14  │
├──────┴─────────────────────┴───────────────────────────────────────┴──────────┤
│ status: Tom G (+2) · Capo 2 · 2 col · ● sincronizado                           │
└────────────────────────────────────────────────────────────────────────────────┘
```

- **Ribbon** (ícones à esquerda): Biblioteca, Repertórios, Buscar, Ajustes.
- **Abas** de músicas abertas, como no Obsidian.
- **Painel direito** recolhível: metadados, diagramas de acordes e **"Aparece em"** (os repertórios que usam esta música, o equivalente aos backlinks do Obsidian).
- **Status bar**: tom, capo, layout e estado do sync. Cada item é clicável e ajusta o valor direto.
- **Quick switcher** `Ctrl/⌘+K`: busca na biblioteca (instantânea) e no Cifra Club (rede) na mesma lista.
- **Paleta de comandos** `Ctrl/⌘+P`: "Transpor +1", "2 colunas", "Modo palco", "Adicionar ao repertório…".

### Shell (mobile)

Bottom tabs: **Biblioteca · Repertórios · Buscar**. Ajustes e conta ficam no avatar do header. O botão de busca universal fica sempre no topo da Biblioteca.

### Busca universal (porta de entrada)

Um campo só. Os resultados chegam em duas seções:

1. **Na sua biblioteca**: instantâneo, local, por título e artista.
2. **No Cifra Club**: rede, com debounce de 250ms e as requisições anteriores canceladas.

Cada resultado do Cifra Club tem duas ações a 1 toque:
- **Abrir**: abre o viewer na hora (busca o conteúdo). Um botão **Salvar** fica no header.
- **＋ Salvar** (ou **＋ Repertório** quando a busca foi aberta a partir de um repertório): salva direto, sem abrir. **Importar nunca abre o editor.**

Offline, a seção do Cifra Club mostra "sem conexão", sem spinner infinito.

### Viewer de cifra

- Controles em uma linha só: `Tom ▾  Capo ▾  Aa  ▥ colunas  ▶ rolagem  ⋯`
- **Tom**: ±semitons e escolha direta do tom de destino. O tom original continua visível ("G → A").
- **Capo**: mostra as formas dos acordes considerando o capo (como o "tom com capo" do Cifra Club).
- **Colunas**: 1 / 2 / auto. Auto escolhe 2 quando a largura cabe ≥ 2 colunas de 40ch.
- **Aa**: tamanho da fonte (um slider, nada de 5 botões).
- **Rolagem automática** com velocidade ajustável. A velocidade fica salva por música.
- **Acordes**: toque num acorde abre o diagrama (violão no v1). Opção de **simplificar** acordes (Am7(9) → Am).
- Seções `[Refrão]` viram chips de navegação.
- Tudo isso é salvo por música (preferências). No repertório, cada item pode sobrescrever o tom.

---

## Repertório (o centro do produto)

### Montagem

- Repertório tem nome, data opcional e notas.
- Itens: **música** ou **divisória** ("Set 2", "Intervalo", "Bis").
- Cada item de música pode ter: **tom próprio para este show** (sobrescreve a preferência da música) e uma **nota curta** ("começa só voz", "falar com o público").
- Reordenar com drag & drop. A ordem usa fractional indexing para dois dispositivos offline não brigarem.
- Adicionar música: a busca universal abre já no contexto do repertório, e cada toque em um resultado adiciona ao fim. Também dá para adicionar pelo viewer (`⋯ → Adicionar ao repertório`) e por seleção múltipla na biblioteca.
- Duração estimada (opcional, por música) com soma total do set.
- Duplicar repertório (o show de amanhã é quase o de hoje).

### Modo Palco

Entra por um botão grande **▶ Tocar** no repertório (ou começando de uma música específica).

- Tela cheia, **wake lock** (a tela não apaga), sem chrome.
- **Próxima / anterior**: swipe horizontal, toque nas bordas esquerda/direita (30% da largura), setas e PageUp/PageDown. As setas e PageUp/PageDown cobrem **pedais Bluetooth** de virar página, que mandam essas teclas.
- A música anterior e a próxima ficam **pré-renderizadas** na memória, então a troca é instantânea.
- Rodapé discreto: `3/14 · Próxima: Tempo Perdido (A) · nota do item`.
- Divisórias aparecem como uma tela de respiro ("Set 2") e um toque segue.
- Layout por padrão em **auto-fit**: escolhe colunas e tamanho de fonte para a música caber na tela sem rolar quando possível. Se não couber, cai para rolagem automática.
- **Trava de toque**: nada é editável no palco e tocar no texto não abre menus. Só navegação e um botão `⋯` discreto (tom, fonte, sair).
- Toque longo no rodapé abre o **setlist overlay** para pular direto para qualquer música.
- Contraste alto: fundo preto puro, letra clara, acordes no accent em negrito.

### Repertórios compartilhados

Um repertório pode ter **membros**. O dono convida amigos e escolhe o nível de cada um:

| Nível | Pode |
|---|---|
| **Dono** | tudo, mais convidar, mudar nível, remover pessoas e apagar o repertório |
| **Edita** | adicionar/remover músicas e divisórias, reordenar, mudar o tom do show e as notas |
| **Só lê** | abrir, ver e tocar no palco |

- **Convite** por link (com o nível escolhido no próprio link, para mandar no grupo da banda) ou por `@usuário`. O link pode ser revogado. Aceitar exige conta; se a pessoa não tiver, cria na hora e cai direto no repertório.
- **O que é de todos:** itens, ordem, divisórias, notas e **tom do show**. **O que é de cada um:** capo, fonte, colunas e velocidade de rolagem. Assim o violonista põe capo sem mudar nada para a cantora.
- **Músicas dos outros:** todo membro consegue abrir as cifras do repertório, inclusive composições e versões de outras pessoas, mas só dentro daquele repertório. "Salvar" leva uma cópia para a própria biblioteca: cifra do Cifra Club vira referência, autoral de outra pessoa vira uma versão sua.
- **Indicadores leves:** avatares no topo, "adicionada por Ana" nos itens e a última atividade ("Ana mudou Amazing Grace para A · há 2 h"). Sem chat e sem notificação push no v1.
- **Offline:** o repertório e o conteúdo de todas as músicas dele ficam no aparelho de cada membro. Edições concorrentes resolvem por item (LWW por campo e ordem fracionária), então duas pessoas adicionando músicas ao mesmo tempo não se atropelam.
- **Permissão é do servidor:** o cliente esconde os controles de quem só lê, mas é o `push` que rejeita mutações sem permissão. Mutação rejeitada volta ao estado do servidor no próximo pull.

---

## Estúdio (composição)

- Editor CodeMirror 6, com o formato de texto atual (linha de acordes acima da letra) e o highlight vindo do parser de `core/`.
- **Teclado de acordes** no mobile (as duas páginas que já existem no app atual), recolhível.
- Preview lado a lado no desktop e alternância rápida (`⌘+E`) no mobile, como o modo leitura/edição do Obsidian.
- Autosave local **a cada tecla** (IndexedDB) e sync com debounce. Não existe indicador "salvando…" bloqueante, só o ponto de sync na status bar.
- **Histórico de versões**: snapshot local a cada sessão de edição, com opção de restaurar. Também guarda o lado perdedor de um conflito de sync.
- **Fork**: "Editar" numa importada cria uma cópia em *Minhas versões* com `forkedFrom` apontando para a original. A importada continua intacta. A música passa a mostrar as duas ("Original / Minha versão").
- Campos: título, artista, tom, capo, BPM opcional, notas livres (letra rascunho, ideias).
- Visibilidade pública/privada como hoje, com a página pública SSR servida por `api/`.

---

## Offline-first e sync

### Princípios

1. **Toda leitura da UI vem do IndexedDB.** Nenhuma tela espera a rede.
2. **Toda escrita vai primeiro para o IndexedDB** e entra numa outbox. A UI nunca espera o servidor.
3. IDs são gerados no cliente (UUID v7), então criar offline funciona igual a criar online.

### Fluxo

```
UI ──escreve──▶ Dexie (tabelas) + outbox
                         │
              online & logado?
                         ▼
          POST /api/sync/push  { mutations[] }   → servidor aplica, devolve ok/conflitos
          GET  /api/sync/pull?cursor=…           → registros alterados desde o cursor (com tombstones)
```

- Gatilhos: abrir o app, voltar ao foreground, voltar a ficar online, a cada 60s com app aberto, e logo após cada escrita (debounce de 2s).
- Conflito: **last-write-wins por registro** (`updatedAt`). Quando o conteúdo de uma cifra autoral perde, o texto perdedor vira uma entrada no histórico de versões, então nada se perde.
- Deletes são tombstones (`deletedAt`) para propagarem entre dispositivos.
- Anônimo: tudo fica só local e a outbox acumula. No login, a outbox inteira sobe.

### Cifras do Cifra Club: só leitura, fora do banco

- Uma cifra do Cifra Club **só é gravada no Postgres quando você mexe nela**, e aí ela vira um fork (`Cifra` com `origin = FORK`). Antes disso, é sempre só leitura.
- "Salvar" uma importada grava no servidor apenas a **referência**: `sourceUrl`, título, artista, tom original e as suas preferências. O **texto** da cifra nunca vai para o banco.
- O texto fica no aparelho (IndexedDB) e é lido offline para sempre. Num aparelho novo, ou para um membro de repertório compartilhado, o app busca o texto pelo proxy `GET /api/import/cifra-club` na primeira vez e guarda localmente.
- O proxy não persiste nada. No máximo, um cache HTTP curto em memória para não repetir scraping em sequência.
- "Atualizar do Cifra Club" é uma ação manual. Nunca acontece sozinha durante um show.

### Auth: login uma vez

- Login e cadastro como hoje (email, senha, username, nome artístico).
- **Sessão deslizante de 365 dias**: cada uso renova. Revogável numa tabela `Session` (logout em outros dispositivos).
- **Token bearer** guardado no dispositivo (Capacitor Secure Storage no APK, IndexedDB no PWA). No APK o app roda em outra origem que a API, e cookie httpOnly cross-origin quebra justamente o "login uma vez". Isso muda a regra atual do CLAUDE.md ("JWT em cookie httpOnly"); o CLAUDE.md será atualizado junto.
- 401 nunca expulsa a pessoa da tela. O sync pausa e um aviso discreto pede para logar de novo.

---

## Modelo de dados

### Servidor (Prisma), migração a partir do atual

```prisma
model Cifra {                       // conteúdo autoral: composições e forks
  // campos atuais +
  origin          CifraOrigin @default(OWN)   // OWN | FORK
  forkedFromUrl   String?                      // fork de cifra do Cifra Club
  forkedFromId    String?                      // fork de Cifra de outra pessoa
  bpm             Int?
  notes           String?
  deletedAt       DateTime?
}

model LibraryItem {                 // substitui SavedCifra + CifraPreference
  id               String   @id            // UUID gerado no cliente
  userId           String
  sourceUrl        String?                 // importada: só a referência, sem conteúdo
  title            String?                 // metadados da importada para listar sem rede
  artist           String?
  originalKey      String?
  cifraId          String?                 // própria/fork/de outro usuário
  transposeOffset  Int      @default(0)
  capo             Int?
  fontScale        Float?
  columns          ColumnMode?             // ONE | TWO | AUTO
  scrollSpeed      Float?
  durationSeconds  Int?
  updatedAt        DateTime @updatedAt
  deletedAt        DateTime?
}

model Lista {                       // "Repertório" na UI; tabela mantida
  // campos atuais +
  eventDate  DateTime?
  notes      String?
  deletedAt  DateTime?
}

model ListaItem {
  // campos atuais, com position: Int → String (fractional index)
  kind               ListaItemKind @default(SONG)  // SONG | BREAK
  sourceUrl          String?                        // música do Cifra Club (referência)
  cifraId            String?                        // música autoral
  addedById          String
  label              String?                        // texto da divisória
  note               String?
  transposeOverride  Int?
  updatedAt          DateTime @updatedAt
  deletedAt          DateTime?
}

model ListaMember {
  listaId   String
  userId    String
  role      MemberRole                // OWNER | EDITOR | VIEWER
  joinedAt  DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@id([listaId, userId])
}

model ListaInvite {
  token      String   @id               // vai no link
  listaId    String
  role       MemberRole                // EDITOR | VIEWER
  createdById String
  revokedAt  DateTime?
}

model Session { id, userId, tokenHash, lastUsedAt, expiresAt, userAgent }
```

Toda tabela sincronizada ganha índice em `updatedAt`. O pull de um usuário devolve o que é dele **mais** tudo dos repertórios em que ele é membro (listas, itens, membros e as `Cifra` autorais referenciadas por esses itens).

**Migração:** `SavedCifra` + `CifraPreference` viram `LibraryItem`. Cada `Cifra` própria ganha um `LibraryItem` do dono. `ListaItem.position` é convertido para chaves fracionárias na ordem atual. Cada `Lista` existente ganha o dono como `ListaMember OWNER`. Cifras que vieram do Cifra Club no app atual ficam como `OWN` (não guardamos `sourceUrl` delas).

### Cliente (Dexie)

As mesmas entidades, mais `outbox`, `versions` (histórico local) e `meta` (cursor do sync, sessão, preferências globais).

---

## Visual

- **Paleta do Obsidian**, o mais fiel possível: escuro `#1e1e1e` (editor) / `#262626` (sidebar, ribbon, status bar) / borda `#363636`, texto `#dadada` / `#b3b3b3` / `#666`. O destaque é o roxo do Obsidian: `#8a5cf5` em botões e `#a68af9` em acordes e links. O tema claro também segue o Obsidian: `#ffffff` / `#f6f6f6`, com destaque `#705dcf`. Sem gradientes e sem sombras pesadas.
- Tipografia: **Inter** na interface e uma **mono** na cifra (o alinhamento acorde/letra exige mono). A hierarquia vem de peso e tamanho, não de cor.
- Densidade de Obsidian: linhas de 32px na sidebar, ícones finos (`lucide-react`) e muito espaço em volta do texto.
- Palco tem tema próprio: preto puro, contraste máximo e acordes maiores.
- Animações curtas (120–180ms), só para dar continuidade (abrir painel, trocar de música no palco), nunca decorativas. Háptico no APK nas ações principais (salvar, próxima música, adicionar ao repertório).
- Ícone próprio, adaptive icon e splash desde o primeiro build.
- Abas, sidebar em árvore, ribbon e status bar seguem a forma do Obsidian (aba ativa com cantos arredondados no topo, mesma cor do editor).

---

## Paridade com o Cifra Club

| Recurso | v1 |
|---|---|
| Busca de músicas | ✅ busca universal |
| Visualizar cifra com tabs | ✅ |
| Transpor / escolher tom | ✅ |
| Capo / tom com capo | ✅ |
| Tamanho da fonte | ✅ |
| Rolagem automática | ✅ |
| Diagrama de acordes | ✅ violão (ukulele e teclado depois) |
| Simplificar cifra | ✅ |
| Modo escuro | ✅ |
| Listas | ✅ repertórios, muito além do CC |
| 2 colunas | ✅ (o CC não faz bem) |
| Imprimir / PDF | ⏭ depois (o app atual tem export PDF, reaproveitável) |
| Afinador, metrônomo | ⏭ depois |
| Videoaulas, letra traduzida | ❌ fora |

---

## Performance (metas mensuráveis)

| Métrica | Meta |
|---|---|
| Abrir o app (2ª vez em diante) até a biblioteca visível | < 800ms num Android médio |
| Abrir uma música da biblioteca | < 100ms (leitura local) |
| Trocar de música no Palco | 1 frame (pré-renderizada) |
| Resultados locais na busca | a cada tecla, < 30ms |
| Bundle inicial (JS gzip) | < 200KB. O CodeMirror carrega lazy, só no Estúdio |

---

## Testes

- **`core/`**: Vitest com cobertura total: parser de linhas, transposição, capo, simplificação, fractional indexing, merge de sync e LWW.
- **`app/`**: Vitest + Testing Library nos fluxos (importar sem login, login no meio do fork, navegação no palco por teclado). Teste de sync com servidor fake: duas "instâncias" offline convergem.
- **`api/`**: testes dos endpoints de sync e da migração, e uma matriz de permissões (dono / edita / só lê / não membro × cada tipo de mutação). Inclui o teste de que conteúdo de cifra do Cifra Club nunca é persistido.
- **CI** (padrão do repo pessoal): testes → build web → `cap sync` → `assembleRelease` → smoke test no emulador → GitHub Release `build-N` + `cifrando-releases` público.

---

## Fases de entrega

Cada fase termina com algo utilizável.

1. **Fundação**: monorepo (`api/`, `app/`, `core/`), extração de `lib/cifra.ts` para `core/`, shell do app novo, PWA instalável e CI.
2. **Biblioteca offline + Cifra Club**: busca universal, importar/salvar sem login, viewer completo (tom, capo, colunas, fonte, rolagem, diagramas). *Daqui já dá para usar no lugar do Cifra Club.*
3. **Repertórios + Modo Palco**: montagem, divisórias, tom por show, palco com pedal e pré-render.
4. **APK**: Capacitor, keystore, pipeline de release e smoke test. Termina com a **medição das metas de performance num Android real** (de preferência o aparelho do dono): abertura a frio até a biblioteca, abrir música e troca no palco, medidas com o Chrome DevTools remoto no WebView do APK. Se alguma meta não bater, isso é resolvido antes de seguir para a fase 5.
5. **Conta + sync**: login uma vez, sessão de 365 dias, push/pull, migração dos dados atuais e upload do conteúdo anônimo.
6. **Estúdio**: editor, fork, composições, histórico de versões e página pública.
7. **Repertórios compartilhados**: membros, níveis, convite por link e @usuário, sync dos repertórios compartilhados e acesso às cifras de outros membros.

---

## Status (2026-12-08)

Fases 1 a 7 implementadas e verificadas (testes + navegador real + Postgres local com dados no formato antigo). Pendentes, por dependerem do dono: configuração da Vercel, secrets do APK, repo público de releases e a medição de performance num Android real (ver plano da fase 4).

## Decidido

- **Hospedagem:** o app novo fica no mesmo domínio, na raiz `/`. O PWA e a API ficam na mesma origem, sem CORS no PWA. Só o APK (Capacitor) chama a API de outra origem.
- **App antigo apagado** na fase 1 (2026-12-08): frontend inteiro e as rotas de API que só ele usava. Ficaram auth, busca/importação do Cifra Club e o banco intacto. As rotas de dados voltam como o sync da fase 5.
- **Visual:** paleta e forma do Obsidian (seção Visual).
- **Repertórios compartilhados** com níveis dono / edita / só lê, escolhidos pelo dono por pessoa e por link.
- **Cifra do Cifra Club** só vai para o banco quando editada (vira fork). Antes disso, o servidor guarda só a referência.
- **Token no aparelho** fica no IndexedDB do app (no APK, o armazenamento do app já é isolado pelo Android), em vez de Secure Storage.
- **Sync** por registro (`dirty` + `updatedAt`) com um endpoint só (`POST /api/sync`), last-write-wins por registro e cursor na hora do servidor.
- **Publicar** só composições próprias. Uma versão de cifra do Cifra Club nunca fica pública.

## Em aberto


- Diagrama de acordes: usar `@tombatossals/chords-db` (MIT) ou gerar algoritmicamente?
- Duração das músicas: só manual ou estimar pelo tamanho da cifra?
