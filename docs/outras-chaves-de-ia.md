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

## Quem transcreve áudio de graça (levantamento de 07/12/2026)

Regra desejada: só aceitar serviços que transcrevem áudio, para o Leon não perder recurso.

| Serviço | Transcreve? | Grátis? | Pronúncia? | Entra? |
|---|---|---|---|---|
| Groq | sim (Whisper, ~28.800 s de áudio/dia) | sim | não | ✅ já usado |
| Gemini | sim (ouve o áudio direto) | sim, cota instável | **sim, o único** | ✅ já usado |
| Cloudflare Workers AI | sim (`@cf/openai/whisper-large-v3-turbo`) | sim, cota diária da própria conta | não | ✅ candidato, **sem chave** |
| OpenAI | sim (Whisper, gpt-4o-transcribe) | não | não | ❌ pago |
| OpenRouter | endpoint de transcrição com modelos pagos | nenhum grátis confirmado | não | ❌ |
| Mistral (Voxtral) | sim | plano grátis não confirmado | não | ❌ por ora |
| Deepgram, AssemblyAI | sim | só créditos de teste; API em outro formato | não | ❌ |

**A saída mais simples é o Workers AI como transcrição padrão.** Ele roda na mesma conta do Cloudflare onde o Leon já está: basta um binding `"ai": { "binding": "AI" }` no `wrangler.jsonc` e `env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio })`. Com ele, o áudio funciona com qualquer chave de texto, e só a **pronúncia** continua exigindo o Gemini. Antes de adotar, confirmar a cota grátis: a documentação fala em 10.000 neurons/dia (≈ 200 min de áudio pela tabela de preços), mas outra página fala em 10 min/dia.

## Outros cuidados

- **Limites do plano grátis variam muito.** OpenRouter `:free` pode não aguentar as cinco perguntas do dia mais a conversa. A landing deve continuar recomendando Groq ou Gemini.
- **OpenAI cobra.** A landing promete "R$ 0 por mês"; aceitar chave paga é escolha da pessoa, mas o texto tem que deixar claro.
- **Detectar pelo prefixo é heurístico.** `sk-` também é o começo de chaves de outros serviços (DeepSeek, por exemplo). Se for preciso aceitar esses, entra um campo opcional `IA_URL` para a URL base, configurado depois no painel.

## Quando implementar

Se alguém reclamar de não conseguir criar uma das duas contas, se o plano grátis de Groq ou Gemini mudar para pior, ou se o número de campos do botão começar a afastar quem instala.
