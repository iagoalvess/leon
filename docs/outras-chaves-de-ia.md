# Ideia: aceitar outras chaves de IA

Registrado em 07/12/2026. **Não implementado**: por enquanto o Leon pede as duas chaves de hoje (Groq e Gemini). Este documento guarda a proposta para quando fizer sentido.

## Por que hoje são duas chaves obrigatórias

- O texto usa o Groq (`gpt-oss-120b`, reserva `gpt-oss-20b`) e, se os dois falharem, o Gemini (`bot/src/ia.ts`, `pedirJson`).
- O áudio usa o Gemini, que ouve e comenta a pronúncia; se ele falhar, o Whisper do Groq só transcreve (`ouvir`).
- O botão "Deploy to Cloudflare" lê o `bot/.dev.vars.example` e **trata todo valor dali como obrigatório**: não existe campo opcional no formulário. Por isso as duas chaves entram juntas.

## A proposta

Um campo só, **`IA_CHAVE`**, com a chave que a pessoa tiver. O Leon descobre o serviço pelo começo da chave e monta a fila de modelos com o que estiver disponível. Chaves extras (`GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `OPENAI_API_KEY`) continuam valendo e entram como reserva; a pessoa cadastra depois no painel do Cloudflare (Worker → Settings → Variables and Secrets).

| A chave começa com | Serviço | Grátis? | Texto | Áudio |
|---|---|---|---|---|
| `gsk_` | Groq | sim | `gpt-oss-120b` / `gpt-oss-20b` | **só transcreve** (Whisper), sem notas de pronúncia |
| `AIza` | Gemini | sim (cota instável) | `gemini-flash-lite-latest` | **transcreve e comenta a pronúncia** |
| `sk-or-` | OpenRouter | só modelos `:free`, com limite diário baixo | qualquer modelo do catálogo | **não** (depende do modelo; não confiável) |
| `sk-` (outros) | OpenAI | **não**, cobra por uso | `gpt-*` | só transcreve (Whisper) |

Todos falam o formato de chat da OpenAI (`/chat/completions` com `response_format: json_object`), que o `pedirJson` já usa; muda só a URL base e o nome do modelo de cada um.

### O que muda no código

- `bot/src/ia.ts`: trocar a lista fixa de tentativas por uma montada a partir das chaves presentes, na ordem Groq → Gemini → OpenRouter → OpenAI. O `ouvir` escolhe Gemini se houver, senão Whisper (Groq ou OpenAI), senão responde que áudio não está disponível.
- `bot/.dev.vars.example`: `TELEGRAM_TOKEN` e `IA_CHAVE` (dois campos no botão, em vez de três).
- `bot/src/setup.ts`: mostrar qual serviço foi reconhecido e o que ele cobre (texto, áudio, pronúncia), com ✅/⚠️/❌ por capacidade, não só por chave.
- `site/` e `README.md`: o passo 2 vira "pegue uma chave de IA", recomendando o Gemini como chave única.
- Instalações atuais (com `GROQ_API_KEY` e `GEMINI_API_KEY`) continuam funcionando sem mudar nada.

## ⚠️ Ponto de atenção: o que cada modelo sabe fazer com áudio

É o que mais pesa nessa mudança. Uma chave pode ser válida e mesmo assim não servir para o áudio:

- **Pronúncia só existe com o Gemini.** Ele recebe o áudio e consegue dizer "o *th* de *think* saiu como *f*". O Whisper (Groq, OpenAI) **só transcreve**, e ainda corrige sozinho parte dos erros ao transcrever, então não serve para avaliar pronúncia.
- **Com só OpenRouter, não há áudio.** Alguns modelos dele aceitam áudio, mas os grátis mudam o tempo todo; não dá para prometer.
- **O formato do áudio importa.** O Telegram manda OGG/Opus. O Gemini e o Whisper aceitam; outros modelos podem exigir WAV ou MP3, o que pediria conversão dentro do Worker (pesado para o limite de 10 ms de CPU do plano grátis).
- **A `/setup` precisa dizer isso claramente**, por exemplo: "✅ Texto · ⚠️ Áudio: só transcrição (sem pronúncia) · ❌ Pronúncia: precisa de uma chave do Gemini". E o bot, ao receber áudio sem suporte, deve responder isso em vez do "me enrolei na língua".
- **Os modelos somem.** O `llama-3.3-70b` saiu do Groq no meio deste projeto. Hoje a `/setup` confere se a chave vale, não se o modelo configurado ainda existe; com mais serviços, vale conferir o modelo também (listar `/models` e procurar o nome).

## Quem transcreve áudio (levantamento de 07/12/2026)

Critério: aceitar só serviços que **transcrevem áudio**, grátis ou pagos, para o Leon não perder recurso. Quem traz chave paga pode usar; a landing e a `/setup` só precisam deixar claro o que é pago.

| Serviço | Texto | Transcrição | Pronúncia (ouve o áudio) | Custo | Entra? |
|---|---|---|---|---|---|
| Groq | ✅ | ✅ Whisper (~28.800 s/dia no grátis) | ❌ | grátis | ✅ já usado |
| Gemini | ✅ | ✅ ouve o áudio direto | ✅ | grátis (cota instável) ou pago | ✅ já usado |
| OpenAI | ✅ | ✅ Whisper, gpt-4o-transcribe | ✅ com modelo de áudio (gpt-4o-audio) | pago | ✅ |
| OpenRouter | ✅ | ✅ endpoint de transcrição (Whisper, Voxtral…) | ✅ modelos com entrada de áudio | pago (créditos); grátis não confirmado | ✅ |
| Mistral | ✅ | ✅ Voxtral | a confirmar | pago | ✅ a confirmar |
| Together, Fireworks, DeepInfra | ✅ | ✅ Whisper | ❌ | pago | ✅ possível |
| Anthropic (Claude), DeepSeek | ✅ | ❌ sem áudio | ❌ | pago | ❌ só com o Workers AI transcrevendo |
| Cloudflare Workers AI | ✅ (modelos abertos) | ✅ Whisper | ❌ | grátis, cota diária da própria conta | ✅ candidato a transcrição padrão, **sem chave** |

**Atenção ao modelo, não só ao serviço.** Uma chave da OpenAI ou do OpenRouter só avalia pronúncia se o Leon usar um modelo que recebe áudio; os modelos comuns de texto não ouvem nada. Na implementação, cada serviço precisa de três nomes de modelo (texto, transcrição e, se houver, pronúncia), configuráveis no `wrangler.jsonc`, e a `/setup` deve testar se cada um existe.

**A saída mais simples é o Workers AI como transcrição padrão.** Ele roda na mesma conta do Cloudflare onde o Leon já está: basta um binding `"ai": { "binding": "AI" }` no `wrangler.jsonc` e `env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio })`. Com ele, o áudio funciona com qualquer chave de texto, e só a **pronúncia** continua exigindo o Gemini. Antes de adotar, confirmar a cota grátis: a documentação fala em 10.000 neurons/dia (≈ 200 min de áudio pela tabela de preços), mas outra página fala em 10 min/dia.

## Outros cuidados

- **Limites do plano grátis variam muito.** OpenRouter `:free` pode não aguentar as cinco perguntas do dia mais a conversa. A landing deve continuar recomendando Groq ou Gemini.
- **Chaves pagas são bem-vindas, mas a landing promete "R$ 0 por mês".** O texto precisa separar: Groq e Gemini continuam o caminho grátis recomendado; OpenAI, OpenRouter e outros entram como opção de quem já paga.
- **Detectar pelo prefixo é heurístico.** `sk-` também é o começo de chaves de outros serviços (DeepSeek, por exemplo). Se for preciso aceitar esses, entra um campo opcional `IA_URL` para a URL base, configurado depois no painel.

## Quando implementar

Se alguém reclamar de não conseguir criar uma das duas contas, se o plano grátis de Groq ou Gemini mudar para pior, ou se o número de campos do botão começar a afastar quem instala.
