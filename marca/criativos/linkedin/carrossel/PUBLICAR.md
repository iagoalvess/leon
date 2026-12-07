# Publicar o Leon no LinkedIn

Tudo o que precisa para o dia: o texto do post, como subir o carrossel e como adicionar o Leon na seção de projetos do perfil.

## Antes de publicar (5 min)

- [ ] Abrir https://leon-english.pages.dev e conferir que a página carrega (hero, "Monte o seu" e o botão **Deploy to Cloudflare**).
- [ ] Mandar uma mensagem para o seu Leon e ver se ele responde: é o que as pessoas vão testar se você mostrar.
- [ ] Ter à mão, nesta pasta: `carrossel.pdf` (o carrossel em um arquivo só) e, se preferir imagens soltas, `01-conversa.png`, `02-dia.png` e `03-landing.png`.

## 1. O texto do post

O LinkedIn não aceita negrito no texto: o trocadilho vai em maiúsculas, **chameLEON**. O carrossel já mostra o "leon" em destaque.

### Versão recomendada (direta)

```
Você entende inglês, mas trava na hora de escrever ou falar?

Eu também. Leio documentação, assisto série sem legenda, mas na hora de mandar uma mensagem ou falar numa call sai um "I have went" que só percebo depois.

O que me faltava não era mais um curso. Era alguém pra conversar todo dia, que corrigisse na hora e não deixasse eu esquecer o que aprendi.

Então fiz o Leon, um camaleão (chameLEON, sacou?) que mora no meu Telegram. Eu escrevo ou mando áudio em inglês, ele responde como um amigo, mostra o que saiu torto com o motivo em português e sugere um jeito mais natural de dizer. Nos áudios, ele ainda comenta a pronúncia.

E ele não fica só esperando: cinco vezes por dia ele me manda uma pergunta de verbos, vocabulário, conversa ou tradução. O que eu erro volta depois, em revisão espaçada, até ficar firme.

Roda inteiro nos planos grátis do Cloudflare, do Groq e do Gemini. Custo: zero. O código é aberto e dá pra montar o seu em uns 10 minutos, sem terminal: é um botão.

leon-english.pages.dev

Se montar o seu, me conta como foi a primeira conversa.
```

### Versão com bastidor

```
Você entende inglês, mas trava na hora de escrever ou falar?

Meu problema nunca foi entender. Era praticar: não tenho com quem conversar em inglês todo dia, e app de idioma me cansa com lição que não tem nada a ver com a minha rotina.

Então resolvi fazer uma ferramenta pra mim: o Leon, um bot do Telegram que conversa em inglês, corrige, explica em português e guarda as expressões novas pra revisar depois. O nome vem de chameLEON: camaleão se mistura em qualquer lugar, e a ideia é você se misturar no inglês.

Algumas decisões que gostei de tomar:
• Ele puxa assunto sozinho, cinco vezes por dia, e não manda outra pergunta se a anterior está sem resposta.
• O nível começa no intermediário e sobe ou desce sozinho pela taxa de acerto.
• Nos áudios, a transcrição mantém os erros de propósito, pra correção ser do que eu falei de verdade.
• Tudo em planos gratuitos, sem servidor ligado: Cloudflare Workers e D1, Groq e Gemini, com reserva entre os modelos.
• Qualquer pessoa monta o seu por um botão de deploy, sem terminal, e libera amigos pelo próprio Telegram.

O código é aberto e o passo a passo está na página:

leon-english.pages.dev

Também está estudando inglês? Testa e me fala o que achou.
```

### Versão curta

```
Você entende inglês, mas trava na hora de escrever ou falar?

Fiz o Leon: um camaleão (chameLEON) no Telegram que conversa em inglês, corrige com o motivo em português, ouve seus áudios e te manda perguntas ao longo do dia.

Grátis, código aberto, e você monta o seu em uns 10 minutos, sem terminal.

leon-english.pages.dev
```

**Fechos opcionais** (colar no fim de qualquer versão):

- **Uso de IA:** "Desenvolvi com IA do começo ao fim, da pesquisa das ferramentas grátis à marca e ao mascote, sob a minha arquitetura e revisão."
- **Projeto irmão:** "É o mesmo jeito de fazer do Uai, cadê o busão?: resolver um problema meu, com custo zero."

**Não coloque o link do seu bot (t.me/leon_english_bot) no post.** Cada clique vira um pedido de acesso para você e, se liberar, divide a sua cota grátis. O link vai para a landing, onde cada pessoa monta o próprio Leon.

## 2. Publicar com o carrossel

O LinkedIn só mostra páginas para deslizar quando o post leva um **documento PDF**; imagens soltas viram uma grade. Por isso o carrossel está em `carrossel.pdf`.

1. Na página inicial do LinkedIn, clique em **Começar uma publicação**.
2. Cole o texto escolhido.
3. Clique no **+** (ou em **Mais**) e escolha **Adicionar um documento**.
4. Envie `carrossel.pdf` (desta pasta).
5. No **título do documento**, escreva: `Leon · o chameleon que treina seu inglês`. É o que aparece no topo do carrossel.
6. Clique em **Concluído** e depois em **Publicar**.

**Se preferir imagens soltas** (grade, sem deslizar): em vez do passo 3, clique no ícone de **foto**, selecione as 3 imagens na ordem e preencha o **texto alternativo** de cada uma (abaixo).

| Ordem | Arquivo | Texto alternativo |
|---|---|---|
| 1 | `01-conversa.png` | Conversa no Telegram com o bot Leon. A pessoa escreve "Yesterday I have went to the gym after work"; o Leon responde perguntando o que ela treinou, corrige "I have went" para "I went" explicando que com "yesterday" se usa o passado simples e sugere a expressão "to hit the gym", ir malhar. Ao lado, o mascote Leon, um camaleão verde-água, pensando. |
| 2 | `02-dia.png` | Título "Ele também puxa assunto". Notificações do Leon ao longo do dia: às 9h, verbos ("By next year, I ___ (work) here for five years"); às 12h, vocabulário ("What does to cut corners mean?"); às 18h, tradução ("Como você diria tô enrolado hoje?"); e, no domingo às 21h, o resumo da semana. O Leon, com a língua em forma de ponto de interrogação, sai de um quadrado verde-escuro. |
| 3 | `03-landing.png` | A página leon-english.pages.dev aberta no navegador, com o título "Treine inglês com um chameleon" e o Leon. Abaixo: R$ 0 por mês, código aberto; Telegram, Cloudflare, Groq e Gemini nos planos grátis, com o passo a passo na página. |

**Depois de publicar:**

- Responda os comentários na primeira hora: é quando o LinkedIn decide se mostra o post para mais gente.
- Se alguém perguntar como montar, mande o link da seção: https://leon-english.pages.dev/#monte

## 3. Adicionar o projeto no perfil

Fica na seção **Projetos** do perfil, junto com o Busão.

1. Abra o seu perfil e clique em **Adicionar seção do perfil** → **Recomendado** → **Adicionar projetos**.
2. Preencha:
   - **Nome do projeto:** `Leon · bot do Telegram para treinar inglês`
   - **Descrição** (cole):

     ```
     Bot do Telegram para praticar inglês todos os dias. O Leon, um camaleão (chameLEON), conversa em inglês, corrige com o motivo em português, ouve áudios e comenta a pronúncia, e manda perguntas de verbos, vocabulário, conversa e tradução ao longo do dia, com revisão espaçada e nível que se ajusta sozinho.

     Roda nos planos grátis do Cloudflare (Workers, D1 e Pages), do Groq e do Gemini, com custo zero e sem servidor ligado. Qualquer pessoa monta o seu sem terminal, por um botão de deploy; o dono libera amigos pelo próprio Telegram.

     Do zero ao ar com IA: pesquisa das ferramentas grátis, arquitetura, código, testes, marca, mascote e landing.

     Página: leon-english.pages.dev
     Código: github.com/iagoalvess/leon
     ```

   - **Competências:** TypeScript, Cloudflare Workers, React, Inteligência artificial (IA), Telegram Bot API (adicione as que aparecerem na busca).
   - **Data de início:** dezembro de 2026. Marque **Estou trabalhando neste projeto no momento** ou ponha dezembro de 2026 como fim.
   - **Associado a:** deixe em branco (é projeto pessoal) ou escolha a sua formação/experiência, se o LinkedIn exigir.
3. Em **Mídia**, clique em **Adicionar mídia**:
   - **Adicionar um link:** `https://leon-english.pages.dev` (o LinkedIn puxa a imagem de compartilhamento sozinho).
   - **Adicionar um link:** `https://github.com/iagoalvess/leon`.
   - **Fazer upload:** `carrossel.pdf` ou `01-conversa.png`.
4. Clique em **Salvar**.

**Opcional, para mais destaque:** em **Destaques** (no topo do perfil), clique no **+** → **Adicionar um post** e escolha o post do Leon depois de publicado.

## Arquivos desta pasta

| Arquivo | O que é |
|---|---|
| `carrossel.pdf` | As 3 imagens num PDF, para o post como documento |
| `01-conversa.png`, `02-dia.png`, `03-landing.png` | As imagens soltas (1080×1350) |
| `*.html`, `base.css` | Fonte de cada imagem |
| `render.sh` | Gera os PNGs de novo: `sh render.sh` |
| `pdf.html` | Junta os PNGs no PDF (comando no topo do arquivo) |
| `landing-hero.png` | Print da landing usado na imagem 3 |
