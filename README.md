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

Uns 10 minutos, sem terminal. Precisa de contas grátis no Telegram, Groq, Google, Cloudflare e GitHub.

1. **Bot:** no [@BotFather](https://t.me/BotFather), `/newbot`, escolha um nome e um usuário terminado em `bot`. Guarde o **token**. Foto: `marca/icones/avatar-telegram-512.png`. Bio: a de `marca/marca.json`.
2. **Chaves de IA:** [console.groq.com/keys](https://console.groq.com/keys) (_Create API Key_) e [aistudio.google.com/apikey](https://aistudio.google.com/apikey) (_Create API key_). Nenhuma pede cartão; no Google, não ative o faturamento.
3. **Publicar:** clique no botão abaixo. O Cloudflare copia o `bot/` para a sua conta do GitHub, cria o banco D1 e pede três valores: `TELEGRAM_TOKEN`, `GROQ_API_KEY` e `GEMINI_API_KEY`.

   [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/iagoalvess/leon/tree/main/bot)

4. **Configurar:** abra o endereço do seu Leon (`https://leon.<sua-conta>.workers.dev`). A página `/setup` confere o token, as chaves e o banco, liga o webhook do Telegram sozinha e pede os **últimos 6 caracteres do token** (só quem instalou tem). Aí aparece o botão **Abrir no Telegram**: toque em _Start_ e você vira o dono.

### Pelo terminal

Com Node 22.18+ e Git, depois dos passos 1 e 2:

```sh
git clone https://github.com/iagoalvess/leon.git
cd leon/bot
npm install
npx wrangler login
npx wrangler deploy                      # cria o banco leon-db e publica
npx wrangler secret put TELEGRAM_TOKEN
npx wrangler secret put GROQ_API_KEY
npx wrangler secret put GEMINI_API_KEY
```

Depois, siga o passo 4. As tabelas se criam sozinhas na primeira mensagem, e o segredo do webhook sai do token.

### Adicionar pessoas

Tudo pelo Telegram: a pessoa manda "oi" para o seu bot e você recebe "Fulano quer usar o seu Leon", com um `/liberar_<id>` para tocar. `/pessoas` lista quem usa, com o `/remover_<id>` de cada um. Cada pessoa tem o próprio nível, histórico e perguntas do dia; todos dividem a mesma cota grátis de IA, que sobra para 2 ou 3 pessoas.

Instalações antigas que usam o segredo `ALLOWED_CHAT_IDS` continuam funcionando: esses IDs contam como donos.

### Deu errado?

Abra `https://leon.<sua-conta>.workers.dev/setup`. Cada item mostra ✅ ou ❌, com o que fazer:

- **Token ou chave com ❌:** no Cloudflare, Worker **leon** → **Settings** → **Variables and Secrets**, troque o valor e recarregue a página.
- **"Me enrolei na língua":** a cota grátis de IA do dia acabou, ou uma chave parou de valer. Para ver o erro ao vivo pelo terminal: `npx wrangler tail` dentro de `bot/` e mande uma mensagem.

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

- O bot só conversa com o dono e as pessoas que ele liberou. Quem não está liberado vira um pedido para o dono, sem passar pela IA (veja [Adicionar pessoas](#adicionar-pessoas)).
- O histórico (últimas 200 mensagens), o vocabulário e as respostas ficam no seu D1.
- As mensagens passam pelo Groq e pelo Google. No plano grátis, o Google pode usar o conteúdo para melhorar os produtos dele: não mande nada sensível.

## Estrutura do repositório

```
bot/     o Worker (TypeScript): webhook do Telegram, cron das perguntas e D1
  src/index.ts    rotas, comandos, conversa, perguntas e resumo
  src/acesso.ts   tabelas, dono, pessoas liberadas e o segredo do webhook
  src/setup.ts    a página /setup: confere tudo e liga o Telegram
  src/ia.ts       Groq e Gemini (texto e áudio), com reserva entre eles
  src/prompts.ts  a personalidade e as instruções do Leon
  src/srs.ts      revisão espaçada, nível e formatação (com testes)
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
