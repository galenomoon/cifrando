# Cifrando — Design Spec
**Data:** 2026-07-31

## Visão Geral

Plataforma de criação e gerenciamento de cifras para compositores. O foco principal é um editor leve e rápido — a sensação deve ser a de editar um arquivo de texto simples. Inspiração visual: VSCode e Yaak.

PDF export está fora do escopo desta versão.

---

## Stack

- **Framework:** Next.js 16 (App Router)
- **Linguagem:** TypeScript
- **Estilo:** Tailwind CSS v4
- **Editor:** CodeMirror 6
- **ORM:** Prisma
- **Banco:** PostgreSQL
- **Auth:** JWT em cookie httpOnly (bcrypt para senha)
- **PDF:** fora do escopo por agora

---

## Páginas e Rotas

```
/                     Landing + Login (email/senha)
/register             Cadastro
/app                  Dashboard — lista de cifras (Server Component, load-once)
/app/new              Editor em branco
/app/[id]             View de uma cifra (modo leitura)
/app/[id]/edit        Editor de cifra existente
/explore              Busca pública por título + @username (foco futuro)
/[username]           Perfil público de um compositor
```

**Navegação mobile:** Tab Navigation no bottom (Dashboard, Nova Cifra, Explorar, Perfil).  
**Navegação desktop:** Sidebar lateral com ícones + tooltip, estilo VSCode/Yaak.

---

## Modelo de Dados

```prisma
model User {
  id          String       @id @default(cuid())
  email       String       @unique
  username    String       @unique  // sem espaços, endereço único
  artistName  String
  password    String       // bcrypt hash
  createdAt   DateTime     @default(now())
  cifras      Cifra[]
  savedCifras SavedCifra[]
}

model Cifra {
  id        String       @id @default(cuid())
  title     String
  artist    String?
  key       String?      // tonalidade original definida pelo compositor (ex: "Am")
  capo      Int          @default(0) // capo sugerido pelo compositor
  content   String       // texto puro, tom original sempre preservado
  isPublic  Boolean      @default(false)
  userId    String
  user      User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  savedBy   SavedCifra[]
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt
}

model SavedCifra {
  id              String   @id @default(cuid())
  userId          String
  cifraId         String
  transposeOffset Int      @default(0) // semitons a partir do original
  capo            Int      @default(0) // capo preferido deste usuário
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  cifra           Cifra    @relation(fields: [cifraId], references: [id], onDelete: Cascade)
  savedAt         DateTime @default(now())

  @@unique([userId, cifraId])
}
```

---

## Editor

### Formato de conteúdo

Texto puro. Linhas de acorde ficam acima das linhas de letra, estilo tablatura clássica:

```
Am        G      F
Quando eu era criança
```

Uma linha é considerada "linha de acorde" se todos os seus tokens são acordes válidos. O parser detecta isso em runtime — nada especial é armazenado para distinguir os dois tipos de linha.

### Modos de digitação

- **Modo Texto:** digitação normal, fonte Roboto Mono
- **Modo Acorde:** toolbar do bottom expande o teclado de acordes

Toggle entre modos via botão no toolbar do editor.

### Toolbar de acordes (bottom, fixo)

Duas páginas, alternadas por um botão — igual ao teclado de símbolos do smartphone:

```
Página 1 — notas:      [ C ][ D ][ E ][ F ][ G ][ A ][ B ]   [→#]
Página 2 — modif.:     [ # ][ b ][ m ][ M ][ 7 ][ 9 ][ 4 ]   [←]
```

O usuário compõe o acorde clicando em sequência. Exemplo: `A` → `m` → `7` insere `Am7` na posição do cursor. `Enter` confirma e move o cursor para a linha seguinte.

### Highlight de acordes

Extensão CodeMirror customizada detecta linhas de acorde e aplica cor de destaque — estilo comentário no VSCode (mais claro, diferenciado visualmente). Linhas de letra ficam na cor padrão.

### Transposição

Controle `Tom ▲▼` fixo no header do editor e do viewer. Altera um offset local (inteiro de semitons), re-renderiza os acordes em tempo real sem modificar o `content` armazenado.

A escala cromática considera preferência por sustenidos ou bemóis de acordo com a tonalidade da música: `C C# D D# E F F# G G# A A# B`.

### Autosave

Debounce de 1.5s após a última digitação. Indicador discreto no header: `salvando…` / `salvo`. Nenhum botão de salvar explícito necessário durante edição.

---

## Estratégia de Dados

### Carregamento inicial (load-once)

`/app` é um Server Component. O servidor lê o JWT do cookie, consulta o Prisma e injeta os dados diretamente no HTML. Nenhum request de carregamento visível no cliente.

```
GET /app
  └─ Server Component lê cookie → Prisma
      └─ { cifras: Cifra[], savedCifras: SavedCifra[] } → HTML pronto
```

### API de mutations (client-side)

```
POST   /api/cifras              criar cifra
PATCH  /api/cifras/[id]         salvar edição / toggle público/privado
DELETE /api/cifras/[id]         deletar cifra
POST   /api/cifras/[id]/save    salvar cifra de outro compositor
PATCH  /api/cifras/[id]/save    atualizar tom/capo da cifra salva
```

Todas as mutations aplicam optimistic update no estado local antes do request. Sem tela de carregamento.

---

## Auth

- Cadastro: `email`, `senha`, `username` (único, sem espaços), `nome artístico`
- Login: email + senha → JWT assinado gravado em cookie httpOnly
- Sem localStorage, sem exposição do token ao JS do cliente
- Middleware Next.js protege todas as rotas `/app/**`

---

## Visibilidade de Cifras

- Cada cifra tem `isPublic: boolean`
- O compositor pode alternar público/privado a qualquer momento via toggle na cifra
- Cifras públicas aparecem no `/explore` e no perfil `/@username`
- Cifras privadas são visíveis apenas pelo dono

---

## Descoberta (foco futuro)

- Busca por título da música + `@username` do compositor
- Página `/explore` com cifras públicas recentes
- Perfil público `/@username` com todas as cifras públicas do compositor

---

## Visual

- **Fonte:** Roboto Mono em todo o editor
- **Tom:** limpo, leve — a interface deve desaparecer e deixar a cifra em foco
- **Inspiração:** VSCode (sidebar, ícones, highlight de sintaxe) + Yaak (layout de workspace, espaço generoso)
- **Mobile first:** breakpoint `md` (768px) separa mobile de desktop
- **Cores:** paleta neutra com accent para acordes destacados
