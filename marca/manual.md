# Manual do Leon

Consolidado em **07/12/2026**. Os tokens ficam em [marca.json](marca.json); o mascote base, em `mascote/base.png`.

## Essência

Um bot do Telegram para treinar inglês: conversa, corrige a gramática, explica expressões naturais e puxa assunto ao longo do dia com perguntas de vocabulário e conjugação.

- Nome: **Leon**, o camaleão. O nome está escondido em *chame**leon***, e o logo mostra isso.
- Tagline: **Blend in.** Camaleão se mistura em qualquer lugar; a ideia é você se misturar no inglês, falando de um jeito natural e não traduzido. Aparece pouco: no hero, na bio do bot e nos posts.
- Bio do bot: *"I'm Leon, a chameleon. I blend in anywhere, and I'll help you blend into English."*

## Voz

**Parceiro de conversa, não professor de cursinho.** Próximo, direto, com humor leve.

- No bot, o Leon fala **em inglês**; a explicação das correções vem em português, curta.
- Corrige sem humilhar: primeiro responde ao que você disse, depois mostra a correção.
- A piada do camaleão aparece **uma vez** por lugar (no `/start`, no hero, na bio). Não repetir em toda mensagem.
- Não usar: "Great job!!!" em tudo, emoji em excesso, jargão de gramática sem exemplo, promessa de fluência ("fluente em 30 dias").

## Cores

| Token | Cor | Papel |
|---|---|---|
| `fundo` | `#F5F1E8` | Fundo creme quente (o mesmo do Busão) |
| `cartao` | `#FFFDF8` | Cartões e balões de conversa na landing |
| `texto` | `#0E3B36` | Texto, a parte forte do logo ("leon") |
| `texto-suave` | `#4D6460` | Texto secundário e legendas |
| `linha` | `#D9D3C7` | Divisórias e bordas |
| `primaria` | `#1FB5A3` | Corpo do Leon: ilustração e áreas grandes, **nunca texto** |
| `primaria-escura` | `#117A6E` | Detalhes, ícones e links sobre o creme |
| `acao` | `#FF8FA3` | Rosa da língua: botões em pílula e destaques. **Sempre com texto `#0E3B36` por cima** |
| `logo-fantasma` | `#3D998D` | Só o "chame" do logo no fundo claro (`#4F8A83` no escuro) |
| `fundo-escuro` | `#0E1621` | Tema escuro (o fundo do Telegram escuro) |

### Contraste (WCAG, luminância relativa sRGB)

| Par | Razão | Uso |
|---|---|---|
| texto `#0E3B36` sobre fundo `#F5F1E8` | **10,97:1** | qualquer tamanho |
| texto sobre cartão `#FFFDF8` | **12,17:1** | qualquer tamanho |
| texto suave `#4D6460` sobre fundo | **5,63:1** | texto corrido (AA) |
| texto `#0E3B36` sobre rosa `#FF8FA3` | **5,72:1** | botão: ok |
| `primaria-escura` `#117A6E` sobre fundo | **4,62:1** | links e ícones: ok |
| "chame" `#3D998D` sobre fundo | **≈3:1** | só no logo, em tamanho grande |
| `primaria` `#1FB5A3` sobre fundo | **2,27:1** | **nunca como texto** |
| rosa `#FF8FA3` sobre fundo | **1,92:1** | **nunca como texto** |
| creme `#F5F1E8` sobre fundo escuro | **16,12:1** | texto no tema escuro |

## Tipografia

**Plus Jakarta Sans**, variável 200–800 (OFL), a mesma do Busão. Arquivo em `fontes/`, com a licença ao lado.

- Logo e títulos: **800**, espaçamento −0,02em.
- Corpo: 500. Legenda: 500, em `texto-suave`.

## Logo

- `logos/logo.png` / `.svg`: símbolo (o Leon no quadrado arredondado) + **chame**leon, com "chame" em `#3D998D` e "leon" em `#0E3B36`.
- `logos/logo-horizontal.png` / `.svg`: só o texto, para quando o mascote já está na tela.
- `logos/simbolo.png`: só o quadrado com o Leon (512 px).
- Os SVGs têm a fonte e o símbolo embutidos. Para regerar: `node privado/marca/logos/gerar-logo.mjs` (da raiz).
- Nunca escrever o logo todo na mesma cor: sem o contraste entre "chame" e "leon", a piada some.

## Ícones

| Arquivo | Uso |
|---|---|
| `icones/avatar-telegram-512.png` | Foto do bot no BotFather (o Telegram recorta em círculo) |
| `icones/icone-180.png` | `apple-touch-icon` da landing (mesmo desenho dos favicons) |
| `icones/icone-96.png`, `icone-32.png`, `icone-16.png` | Favicons: a cabeça do Leon no quadrado verde-escuro `#0E3B36`, como o hero. Lê nos dois temas do navegador; o quadrado creme sumia no tema escuro. Regerar com `privado/marca/icones/favicons.ps1` |

A arte foi reenquadrada para o círculo: o olho e a espiral inteira cabem no recorte.

## Mascote: qual pose em qual tela

Todas com fundo transparente, 1254 px, o mesmo Leon da `base.png`.

| Pose | Arquivo | Onde |
|---|---|---|
| Perguntando | `mascote/perguntando.png` | A língua vira "?". Hero da landing, perguntas do dia |
| Comemorando | `mascote/comemorando.png` | Acerto, item que subiu de caixa, semana boa no `/resumo` |
| Pensando | `mascote/pensando.png` | Correção de frase, "como funciona" |
| Dormindo | `mascote/dormindo.png` | `/pausa`, fora do horário |
| Confuso | `mascote/confuso.png` | A língua em nó. Erro, cota da IA estourada, áudio que não deu para entender |

- Uma pose por tela.
- O "zzz" do dormindo é `#117A6E` e some no fundo escuro: no tema escuro, use outra pose ou um cartão creme por trás.

## O que não fazer

- Trocar as cores do Leon, redesenhar o rosto ou tirar a espiral da língua. **Única exceção:** no hero da landing, o Leon muda de cor devagar (`filter: hue-rotate`, ciclo de 14 s), como um camaleão; para quem pede menos movimento, ele fica na cor original.
- Usar o rosa ou o verde-água do corpo como cor de texto.
- Aplicar gradiente, sombra, brilho, 3D ou textura no mascote, no logo ou nos ícones.
- Copiar o tucano.sh: ele é só a referência de estilo (formas chapadas, creme, pílulas).
- Coruja verde ou qualquer coisa que lembre o Duolingo.
