# Cifrando v2 — Fase 5: Conta + sync

**Spec:** seções "Offline-first e sync", "Auth: login uma vez" e "Modelo de dados".

**Objetivo:** entrar uma vez e ter a biblioteca, as preferências e os repertórios iguais em todos os aparelhos, sem nunca bloquear a tela esperando a rede. Quem já usava o app antigo encontra as suas cifras e listas depois do primeiro login.

## Decisões

- **Rastreamento de mudanças por registro, não por outbox de operações.** Cada registro sincronizado tem `updatedAt` (hora do aparelho, decide o conflito) e `dirty` (1 = precisa subir). Os repositórios marcam `dirty` em toda escrita. Deletes de registros sincronizados viram entradas na tabela local `deletions`. Isso é mais simples que uma outbox e não perde nada, porque o estado atual é o que importa.
- **Um endpoint só:** `POST /api/sync` recebe `{ cursor, changes }`, aplica com last-write-wins por registro (`updatedAt`) e devolve o que mudou no servidor desde o `cursor`. O cursor é a hora do **servidor** (`serverUpdatedAt`), então relógio errado no aparelho não faz perder mudanças.
- **Conteúdo do Cifra Club nunca sobe.** O servidor recusa `content` em músicas `import`. Ao receber uma importada sem conteúdo, o aparelho busca o texto pelo proxy e guarda localmente (sem marcar `dirty`).
- **Sessão:** token aleatório (o servidor guarda só o hash) com validade deslizante de 365 dias, renovada a cada uso. Enviado como `Authorization: Bearer`. Logout apaga a sessão no servidor. 401 nunca apaga dados locais: o sync pausa e o app pede para entrar de novo.
- **Token no aparelho:** no IndexedDB do app (tabela `meta`). No APK, o armazenamento do app já é isolado pelo Android. Diferença em relação ao spec (Secure Storage), registrada lá.
- **Tabelas novas no servidor** (`LibrarySong`, `SongPreference`, `Setlist`, `SetlistItem`, `Session`), com migração dos dados antigos (`Cifra` → `LibrarySong` própria, `SavedCifra` → cópia, `CifraPreference`/`SavedCifra` → `SongPreference`, `Lista`/`ListaItem` → `Setlist`/`SetlistItem`). As tabelas antigas ficam intocadas até uma limpeza futura.

## Tarefas

1. `core/`: tipos do protocolo de sync, `isIncomingNewer`, validação de cadastro e login com mensagens exatas. 100% de cobertura.
2. `api/`: schema e migração (testada num Postgres local descartável com dados no formato antigo), sessões, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/sync`, com testes.
3. `app/`: banco local v3 (`dirty`, `updatedAt`, `deletions`, `meta`), repositórios marcando mudanças, motor de sync (ao abrir, ao voltar online, ao focar, a cada 60s e 2s depois de cada escrita), hidratação das importadas.
4. `app/`: conta: botão no ribbon e no cabeçalho do celular, sheet de entrar/criar conta, estado do sync na status bar, sair deste aparelho.
5. Verificação real: dois navegadores (perfis) contra o Postgres local, um offline, convergência.
