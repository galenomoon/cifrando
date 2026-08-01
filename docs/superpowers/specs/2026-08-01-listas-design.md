# Listas — Cifrando

**Data:** 2026-08-01
**Status:** Aprovado

---

## Objetivo

Módulo de listas privadas para organização de cifras. Uma lista funciona como uma playlist — o usuário nomeia, adiciona cifras em qualquer ordem e pode reorganizá-las. Listas são sempre privadas e servem apenas para organização pessoal.

---

## Regras de Negócio

- Uma cifra pode estar em múltiplas listas
- Deletar uma lista desvincula as cifras mas não as apaga
- Deletar uma cifra remove-a automaticamente de todas as listas (cascade no `ListaItem`)
- Listas não são compartilháveis — sem rotas públicas
- Ordenação é persistida por campo `position` no `ListaItem`

---

## Modelo de Dados

```prisma
model Lista {
  id        String      @id @default(cuid())
  name      String
  userId    String
  user      User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  items     ListaItem[]
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt
}

model ListaItem {
  id       String @id @default(cuid())
  listaId  String
  cifraId  String
  position Int
  lista    Lista  @relation(fields: [listaId], references: [id], onDelete: Cascade)
  cifra    Cifra  @relation(fields: [cifraId], references: [id], onDelete: Cascade)

  @@unique([listaId, cifraId])
}
```

Adicionar ao `User`: `listas Lista[]`
Adicionar ao `Cifra`: `listaItems ListaItem[]`

---

## API Routes

Todas verificam JWT e garantem ownership. Sem rotas públicas.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/listas` | Lista todas as listas do usuário com `_count.items`. Aceita `?cifraId=` opcional: retorna também `containsCifra: boolean` em cada item |
| POST | `/api/listas` | Cria lista (`{ name }`) |
| PATCH | `/api/listas/[id]` | Renomeia lista (`{ name }`) |
| DELETE | `/api/listas/[id]` | Deleta lista (cascade em `ListaItem`, cifras intactas) |
| GET | `/api/listas/[id]` | Retorna lista com cifras ordenadas por `position` asc |
| POST | `/api/listas/[id]/items` | Adiciona cifra (`{ cifraId }`), position = max+1 |
| DELETE | `/api/listas/[id]/items/[cifraId]` | Remove cifra da lista |
| PATCH | `/api/listas/[id]/reorder` | Reordena (`{ cifraIds: string[] }`) — atualiza positions em transação |

---

## Páginas e Rotas

```
/app                   Dashboard — tab Listas agora funcional
/app/listas/[id]       Página de uma lista específica
```

### `/app/listas/[id]` (Server Component)
- Lê JWT do cookie, verifica ownership
- Busca lista com `items` ordenados por `position asc`, cada item com dados da `Cifra`
- Passa para `ListaViewClient`

---

## Componentes Novos

### `app/app/_components/listas-tab.tsx`
Tab de listagem de listas. Recebe `listas` como prop. Exibe cards. Botão "Nova Lista" no header abre `NovaListaModal`. Menu "..." em cada card com Renomear e Deletar (confirmação inline igual ao padrão das cifras).

### `app/app/_components/lista-card.tsx`
Card de uma lista: nome em destaque + "X músicas" em cinza + botão "..." com menu. Link para `/app/listas/[id]`.

### `app/app/_components/nova-lista-modal.tsx`
Modal simples com campo de texto para o nome. Botões Cancelar e Criar. Submit chama `POST /api/listas`. Otimistic update.

### `app/app/_components/add-to-lista-sheet.tsx`
Bottom sheet acionado pelo menu "..." da cifra (opção "Adicionar a lista"). Ao montar, faz `GET /api/listas?cifraId=[id]` para saber quais listas já contêm a cifra. Exibe lista com checkbox — listas que já contêm aparecem marcadas — toque alterna. Linha "+ Nova lista" no final cria inline. Cada toggle chama `POST` ou `DELETE` em `/api/listas/[id]/items`. Otimistic update.

### `app/app/listas/[id]/_components/lista-view-client.tsx`
Client component principal da página de lista. Gerencia estado de items e modo Reorganizar.

- **Estado normal:** cifras na ordem salva, botão flutuante "Adicionar cifra", header com nome da lista + botão "Reorganizar"
- **Modo Reorganizar:** ativado pelo botão no header, mostra handles `⠿` à esquerda de cada item via `@dnd-kit/sortable`, header muda para "Pronto" que ao ser pressionado chama `PATCH /api/listas/[id]/reorder` com a nova ordem e sai do modo
- Botão de remoção (×) em cada item remove do state e chama `DELETE /api/listas/[id]/items/[cifraId]`

### `app/app/listas/[id]/_components/sortable-lista-item.tsx`
Item da lista com suporte a `@dnd-kit/sortable`. Exibe título, artista, tom. Handle de drag visível apenas no modo Reorganizar.

### `app/app/listas/[id]/_components/add-cifra-sheet.tsx`
Bottom sheet com todas as cifras do usuário exceto as que já estão na lista. Search bar no topo (filtra por título/artista). Toque numa cifra adiciona na última posição via `POST /api/listas/[id]/items`. Otimistic update.

---

## Modificações em Arquivos Existentes

### `prisma/schema.prisma`
Adiciona `Lista`, `ListaItem`, e as relações inversas em `User` e `Cifra`.

### `app/app/page.tsx`
Adiciona busca de listas do usuário (com `_count`) ao lado das cifras e passa para `AppClient`.

### `app/app/_components/app-client.tsx`
- Recebe `listas` inicial como prop
- Gerencia estado `listas` com otimistic updates (criar, renomear, deletar)
- Substitui `ComingSoon` da tab `lists` por `<ListasTab>`
- Passa callbacks de mutação para `ListasTab`

### `app/app/_components/cifras-tab.tsx`
- Menu "..." da cifra ganha item "Adicionar a lista" acima de "Excluir"
- Ao clicar, abre `AddToListaSheet` passando o `cifraId`
- `AddToListaSheet` recebe a lista de listas via prop (do estado do `AppClient`)

---

## Pacote Novo

`@dnd-kit/core` + `@dnd-kit/sortable` — drag-and-drop com suporte a touch para o modo Reorganizar.

---

## Fora do Escopo

- Compartilhamento de listas
- Listas públicas
- Reordenação fora do modo Reorganizar
- Capa/imagem de lista
- Listas colaborativas
