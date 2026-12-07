# Leon

![chameleon, com "leon" em destaque](marca/logos/logo.png)

Bot pessoal do Telegram para treinar inglês. O Leon é um chame**leon**: conversa com você em inglês, corrige a gramática, sugere um jeito mais natural de dizer as coisas e, ao longo do dia, manda perguntas de conjugação, vocabulário, tradução e conversa. O que você aprende volta em revisões espaçadas até ficar firme. Aceita texto e áudio.

Tudo roda em planos gratuitos, sem servidor ligado: Cloudflare Workers + D1, Groq e Gemini.

Página: [leon-english.pages.dev](https://leon-english.pages.dev)

## Como funciona

- **Conversa:** cada mensagem vai para o modelo com as últimas 20 do histórico. A resposta vem em três partes: a resposta do Leon, as correções (✏️, com o motivo em português) e uma expressão natural (💡), que fica salva para revisão.
- **Áudio:** o Gemini ouve o áudio, transcreve sem corrigir e comenta a pronúncia. Se a cota dele acabar, o Whisper do Groq só transcreve.
- **Perguntas do dia:** às 9h, 12h, 15h, 18h e 21h (Brasília), o Leon pergunta. Metade das vezes é revisão de um item vencido; na outra metade, coisa nova, em rodízio entre verbos, vocabulário, conversa e tradução. Se a pergunta anterior está sem resposta, ele não manda outra.
- **Revisão espaçada:** caixas de Leitner. Acertou, o item volta em 3, 7, 14, 30 e 60 dias; errou, volta amanhã.
- **Nível:** começa em B1. Com 80% de acerto nas últimas 20 respostas, sobe (B2, C1); abaixo de 40%, desce.
- **Resumo:** domingo às 21h chega o resumo da semana (respostas, acertos, itens novos e onde mais errou).
- **Modelos:** texto no Groq (`gpt-oss-120b`, reserva `gpt-oss-20b`, cada um com a própria cota) e, se os dois falharem, no Gemini. Os nomes ficam em `bot/wrangler.jsonc` para trocar sem mexer no código.

Comandos: `/pergunta`, `/resumo`, `/nivel [B1|B2|C1]`, `/pausa`, `/volta`, `/reset`.

## Colocar no ar

Requer Node 22.18 ou mais novo e uma conta grátis no Cloudflare.

1. **Bot:** no [@BotFather](https://t.me/BotFather), `/newbot` (sugestão: `@leon_english_bot`). Guarde o token. Foto: `marca/icones/avatar-telegram-512.png`. Bio: a de `marca/marca.json`.
2. **Seu chat_id:** mande qualquer mensagem para o bot e abra `https://api.telegram.org/bot<TOKEN>/getUpdates`; é o `message.chat.id`.
3. **Chaves de IA:** [console.groq.com/keys](https://console.groq.com/keys) e [aistudio.google.com/apikey](https://aistudio.google.com/apikey). Nenhuma pede cartão.
4. **Cloudflare:**
   ```sh
   npm install
   cd bot
   npx wrangler login
   npx wrangler d1 create leon-db        # cole o database_id em wrangler.jsonc
   npm run db:schema
   npx wrangler secret put TELEGRAM_TOKEN
   npx wrangler secret put WEBHOOK_SECRET   # qualquer texto aleatório, ex.: saída de `openssl rand -hex 32`
   npx wrangler secret put ALLOWED_CHAT_IDS
   npx wrangler secret put GROQ_API_KEY
   npx wrangler secret put GEMINI_API_KEY
   npx wrangler deploy                      # imprime a URL https://leon.<conta>.workers.dev
   ```
5. **Webhook:** aponte o Telegram para o Worker, com o mesmo segredo do passo 4:
   ```sh
   curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://leon.<conta>.workers.dev&secret_token=<WEBHOOK_SECRET>&allowed_updates=[\"message\"]"
   ```
6. Mande `/start` para o bot.

### Deploy automático (GitHub Actions)

A cada push na `main`, o `.github/workflows/deploy.yml` roda lint, formatação, tipos, testes e build, e publica o bot (Worker) e a landing (Pages). Para isso, uma vez só:

1. No Cloudflare: ícone de perfil → **My Profile** → **API Tokens** → **Create Token** → modelo **Edit Cloudflare Workers** → **Use template**.
2. Em **Permissions**, clique em **+ Add more** e acrescente **Account · Cloudflare Pages · Edit** e **Account · D1 · Edit**.
3. Em **Account Resources**, deixe só a sua conta. **Continue to summary** → **Create Token** e copie o token (ele só aparece uma vez).
4. Copie também o **Account ID**: em **Workers & Pages**, na coluna da direita.
5. No GitHub, no repositório: **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. Crie `CLOUDFLARE_API_TOKEN` (o token) e `CLOUDFLARE_ACCOUNT_ID` (o Account ID).
6. Faça um push (ou, na aba **Actions**, abra a última execução e clique em **Re-run all jobs**) e confira que os dois passos de publicação ficaram verdes.

Sem esses segredos, o CI só confere o código e pula a publicação. Para publicar à mão: `npm run deploy` (bot) e `npm run deploy:site` (landing).

## Privacidade

- O bot só conversa com os chats em `ALLOWED_CHAT_IDS` (IDs separados por vírgula). Quem não está na lista recebe só o próprio ID, sem passar pela IA; para liberar um amigo, acrescente o ID dele com `npx wrangler secret put ALLOWED_CHAT_IDS`. Cada pessoa tem o próprio histórico, nível e revisões, mas todos dividem a mesma cota grátis de IA.
- O histórico (últimas 200 mensagens), o vocabulário e as respostas ficam no seu D1.
- As mensagens passam pelo Groq e pelo Google. No plano grátis, o Google pode usar o conteúdo para melhorar os produtos dele: não mande nada sensível.

## Estrutura do repositório

```
bot/     o Worker (TypeScript): webhook do Telegram, cron das perguntas e D1
  src/index.ts    rotas, comandos, conversa, perguntas e resumo
  src/ia.ts       Groq e Gemini (texto e áudio), com reserva entre eles
  src/prompts.ts  a personalidade e as instruções do Leon
  src/srs.ts      revisão espaçada, nível e formatação (com testes)
  schema.sql      tabelas do D1
site/    landing (Vite, React, Tailwind), no Cloudflare Pages
marca/   identidade visual: manual, tokens, mascote, poses, logos, ícones e a imagem de compartilhamento
```

## Como desenvolver

```sh
npm run lint          # oxlint
npm run format        # Prettier (format:check só confere)
npm run typecheck     # tsc --noEmit
npm run test          # Vitest
npm run dev -w bot    # Worker local; copie bot/.dev.vars.example para bot/.dev.vars
npm run dev -w site   # landing local
```

## Licenças

- **Código:** [MIT](LICENSE).
- **Fonte:** Plus Jakarta Sans, SIL Open Font License 1.1 (licença em [`marca/fontes/`](marca/fontes/Plus-Jakarta-Sans-LICENSE.txt)).
- **Mascote, ícones e marca:** feitos para este projeto, em [`marca/`](marca/manual.md).
