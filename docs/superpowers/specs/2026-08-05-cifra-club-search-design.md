# Busca e Importação do Cifra Club

**Data:** 2026-08-05  
**Status:** Aprovado

---

## Objetivo

Permitir que o usuário pesquise músicas no Cifra Club diretamente de dentro do Cifrando e abra o editor já pré-preenchido com título, artista, tom e conteúdo da cifra.

---

## Fluxo de usuário

1. Usuário clica no botão "Nova Cifra" em `TabsHeader` → abre mini-menu com duas opções:
   - **Criar do zero** → navega para `/app/new` (comportamento atual)
   - **Buscar no Cifra Club** → abre modal de busca
2. Usuário digita no modal → debounce de 300ms → resultados aparecem (imagem + nome + artista)
3. Usuário clica em um resultado → loading → `/app/new` abre pré-preenchido

---

## Arquitetura

### Novos arquivos

```
app/api/search/cifra-club/route.ts
app/api/import/cifra-club/route.ts
app/app/_components/nova-cifra-menu.tsx
app/app/_components/cifra-club-search-modal.tsx
```

### `GET /api/search/cifra-club?q=...`

- Faz `fetch` para `https://solr.sscdn.co/cc/c7/?q={q}&limit=10`
- Headers obrigatórios: `Origin: https://www.cifraclub.com.br`, `Referer: https://www.cifraclub.com.br/`, `User-Agent` realista
- Filtra `docs` onde `tipo === "2"` (músicas; ignora artistas e álbuns)
- Retorna `{ docs: Array<{ txt: string, art: string, dns: string, url: string, imgm: string }> }`
- Sem cache — resultados em tempo real

### `GET /api/import/cifra-club?url=...`

- Valida que `url` começa com `https://www.cifraclub.com.br/` → 400 caso contrário
- Faz `fetch` da página com User-Agent realista
- Parseia com `cheerio`:
  - `h1` → `title`
  - `h2 a` → `artist`
  - Elemento contendo "Tom:" → `key` (extrai a nota, ex: "G")
  - `pre` dentro de `.cifra_cnt` → `content`
- Retorna `{ title: string, artist: string, key: string, content: string }`

### `NovaCifraMenu` (`app/app/_components/nova-cifra-menu.tsx`)

- Substitui o `<Link href="/app/new">` em `TabsHeader`
- Estado local `open: boolean` para o mini-menu
- Dois itens: "Criar do zero" e "Buscar no Cifra Club"
- Ao clicar em "Buscar no Cifra Club": abre `CifraClubSearchModal`

### `CifraClubSearchModal` (`app/app/_components/cifra-club-search-modal.tsx`)

- Overlay fixo com fundo escuro (padrão dos outros dialogs do projeto)
- Input controlado com placeholder "Pesquisar músicas..."
- Debounce de 300ms via `setTimeout`/`clearTimeout`; `useRef` para `AbortController` cancela requests anteriores
- Lista de resultados: `imgm` (foto 40×40), `txt` (nome), `art` (artista)
- Ao selecionar resultado:
  1. Mostra loading (spinner inline no item ou overlay leve)
  2. Chama `GET /api/import/cifra-club?url=https://www.cifraclub.com.br/{dns}/{url}/`
  3. Salva JSON em `sessionStorage` com chave `cifraclub_import`
  4. `router.push('/app/new?from=cifraclub')`

### `CifraPageClient` — mudança mínima

- No `useEffect` de mount, verifica `searchParams.get('from') === 'cifraclub'`
- Se sim: lê `sessionStorage.getItem('cifraclub_import')`, parseia, pré-preenche `title`, `artist`, `key`, `content`; remove a chave do sessionStorage
- Se sessionStorage estiver vazio (ex: reload): abre editor em branco normalmente

---

## Estados de UI

### Busca
| Estado | Comportamento |
|--------|--------------|
| Query vazia | Lista limpa, sem request |
| Carregando | Spinner no lugar da lista |
| Com resultados | Lista de itens clicáveis |
| Sem resultados | "Nenhuma música encontrada." |
| Erro de rede | "Erro ao buscar. Tente novamente." |

### Importação (ao clicar no resultado)
| Estado | Comportamento |
|--------|--------------|
| Carregando | Loading no item selecionado |
| Sucesso | Navega para `/app/new?from=cifraclub` |
| Erro (sem `<pre>` ou rede) | Toast de erro, modal permanece aberto |
| URL inválida | API retorna 400 (não exposto ao usuário no fluxo normal) |

---

## Dependências

- `cheerio` — parsing de HTML server-side (nova dependência)
- Nenhuma outra dependência nova

---

## Fora de escopo

- Cache de resultados de busca
- Suporte a importar de outras fontes além do Cifra Club
- Filtragem por tom ou dificuldade nos resultados
