# Cifrando v2 — Fase 6: Estúdio

**Spec:** seção "Estúdio (composição)" e "Modelo mental do usuário".

**Objetivo:** editar uma cifra do Cifra Club cria a **sua versão** (fork) e mantém a original; criar composições do zero. Os dois exigem conta, pedida ali mesmo, continuando a ação depois do login.

## Decisões

- **Editor:** CodeMirror 6, carregado sob demanda (`React.lazy`) só na rota do Estúdio, para não pesar a abertura do app. As linhas de acorde, seção, tablatura e comentário são destacadas pela `classifyLine` do `core/`.
- **Salvamento:** cada mudança grava no banco local (debounce de 300ms) e marca a música para sync. Não existe botão "salvar".
- **Fork:** `origin: 'fork'`, `forkOfId` aponta para a importada, as preferências são copiadas. A importada continua igual. O viewer liga uma à outra ("ver original" / "minha versão").
- **Histórico de versões (local):** um retrato por sessão de edição (ao abrir o Estúdio, se o texto mudou desde o último retrato). Quando o sync traz uma versão remota que vence uma edição local não enviada, o texto local vira um retrato "conflito com outro aparelho". Restaurar cria um retrato novo: nada é apagado.
- **Pública:** só composições próprias (`origin: 'own'`) podem ser públicas. Uma versão sua de uma cifra do Cifra Club nunca é publicada, porque seria republicar o conteúdo deles. Link `/p/:songId`, lido por `GET /api/public/songs/:id` (sem login).
- **Teclado de acordes (celular):** duas páginas (notas e modificadores), insere no cursor.

## Aceite

- [ ] Editar uma importada sem conta pede login e, depois de entrar, abre o editor já na versão sua.
- [ ] O texto digitado aparece na prévia na hora e sobrevive a fechar o app.
- [ ] A original importada não muda.
- [ ] Uma composição pública abre pelo link sem login; uma versão de cifra do Cifra Club não oferece a opção.
- [ ] Bundle inicial sem o CodeMirror.
