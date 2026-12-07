import type { ReactNode } from 'react'
import { CabecaSecao, Codigo, Comando, LINKS, Numero, Pilula } from './base'

const link = (href: string, texto: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-texto font-bold underline">
    {texto}
  </a>
)

const ANTES = ['Node 22 ou mais novo', 'Git', 'Um terminal', 'Contas grátis no Cloudflare, Groq e Google']

const PASSOS: { titulo: string; texto: ReactNode; comando?: string[] }[] = [
  {
    titulo: 'Crie o seu bot no Telegram',
    texto: (
      <>
        No {link(LINKS.botfather, '@BotFather')}, mande <Codigo>/newbot</Codigo>, escolha um nome e um usuário
        terminado em <Codigo>bot</Codigo>. Guarde o <b className="text-texto">token</b> que ele devolve. Foto
        e bio prontas estão em <Codigo>marca/</Codigo>, no repositório.
      </>
    ),
  },
  {
    titulo: 'Pegue as duas chaves de IA',
    texto: (
      <>
        Uma no {link(LINKS.groq, 'Groq')} (<i>API Keys → Create API Key</i>) e outra no{' '}
        {link(LINKS.gemini, 'Google AI Studio')} (<i>Create API key</i>). Nenhuma pede cartão; no Google, não
        ative o faturamento.
      </>
    ),
  },
  {
    titulo: 'Baixe o projeto e entre no Cloudflare',
    texto: (
      <>
        O login abre o navegador: é só clicar em <i>Allow</i>.
      </>
    ),
    comando: [
      'git clone https://github.com/iagoalvess/leon.git',
      'cd leon/bot',
      'npm install',
      'npx wrangler login',
    ],
  },
  {
    titulo: 'Crie o banco',
    texto: (
      <>
        O primeiro comando imprime um <Codigo>database_id</Codigo> (se ele perguntar se deve adicionar à
        configuração, responda <i>no</i>): cole esse ID no lugar do que está em{' '}
        <Codigo>bot/wrangler.jsonc</Codigo>. O segundo cria as tabelas.
      </>
    ),
    comando: [
      'npx wrangler d1 create leon-db',
      '# cole o database_id em wrangler.jsonc',
      'npm run db:schema',
    ],
  },
  {
    titulo: 'Guarde as chaves e publique',
    texto: (
      <>
        Cada comando pede um valor. No <Codigo>WEBHOOK_SECRET</Codigo>, invente uma senha longa (só letras e
        números). O deploy termina mostrando o endereço do seu bot, algo como{' '}
        <Codigo>https://leon.seu-nome.workers.dev</Codigo>.
      </>
    ),
    comando: [
      'npx wrangler secret put TELEGRAM_TOKEN',
      'npx wrangler secret put GROQ_API_KEY',
      'npx wrangler secret put GEMINI_API_KEY',
      'npx wrangler secret put WEBHOOK_SECRET',
      'npx wrangler deploy',
    ],
  },
  {
    titulo: 'Ligue o Telegram no seu bot',
    texto: (
      <>
        Abra este endereço no navegador, trocando as três partes em maiúsculas. Se aparecer{' '}
        <Codigo>&quot;Webhook was set&quot;</Codigo>, deu certo.
        <span className="bg-cartao border-linha mt-3 block overflow-x-auto rounded-xl border px-3 py-2 font-mono text-[0.8rem] whitespace-nowrap">
          https://api.telegram.org/bot<b className="text-crista">TOKEN</b>/setWebhook?url=
          <b className="text-crista">URL_DO_DEPLOY</b>&amp;secret_token=
          <b className="text-crista">WEBHOOK_SECRET</b>
        </span>
      </>
    ),
  },
  {
    titulo: 'Mande “oi” e libere você',
    texto: (
      <>
        O Leon ainda não conhece ninguém, então responde com o <b className="text-texto">seu ID</b> (um
        número). Cole esse número no comando abaixo e mande <Codigo>/start</Codigo>. Pronto.
      </>
    ),
    comando: ['npx wrangler secret put ALLOWED_CHAT_IDS'],
  },
]

export function Monte() {
  return (
    <section aria-labelledby="monte" className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
      <CabecaSecao
        id="monte"
        sobretitulo="Monte o seu"
        titulo={
          <>
            Seu Leon em uns <span className="sublinhado">20 minutos</span>.
          </>
        }
      >
        <p>
          O código é aberto e cada pessoa sobe o próprio Leon, nos planos grátis: Cloudflare para rodar e
          guardar, Groq e Gemini para pensar e ouvir. Os comandos abaixo são todos; é copiar e colar.
        </p>
      </CabecaSecao>

      <div className="border-linha mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl border px-6 py-4">
        <span className="text-suave text-sm font-bold tracking-wide uppercase">Antes de começar</span>
        {ANTES.map((a) => (
          <span key={a} className="flex items-center gap-2 font-semibold">
            <span aria-hidden="true" className="bg-acao h-2 w-3 rounded-full" />
            {a}
          </span>
        ))}
      </div>

      <div className="mt-4 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <ol className="min-w-0 space-y-3">
          {PASSOS.map((p, i) => (
            <li key={p.titulo} className="bg-cartao border-linha flex gap-4 rounded-3xl border p-5 sm:p-6">
              <Numero n={i + 1} />
              <div className="min-w-0 grow">
                <h3 className="text-lg">{p.titulo}</h3>
                <div className="text-suave mt-1 leading-relaxed">{p.texto}</div>
                {p.comando && <Comando linhas={p.comando} />}
              </div>
            </li>
          ))}
        </ol>

        <aside className="bg-menta rounded-[2rem] p-6 text-center lg:sticky lg:top-24">
          <img
            src="/mascote/pensando.png"
            alt="O Leon pensando, olhando para cima com a ponta da língua no queixo."
            width={640}
            height={640}
            loading="lazy"
            className="mx-auto w-48"
          />
          <p className="mt-2 text-2xl font-extrabold tracking-tight">R$ 0 por mês</p>
          <p className="text-suave mt-2 leading-relaxed">
            Sem servidor ligado e sem cartão. Para você e alguns amigos, os planos grátis sobram.
          </p>
          <Pilula href={LINKS.passoAPasso} externo grande className="mt-6 w-full">
            README no GitHub
          </Pilula>
        </aside>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div
          id="amigos"
          className="bg-cartao border-linha min-w-0 scroll-mt-24 rounded-3xl border p-6 sm:p-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-suave text-sm font-bold tracking-wide uppercase">Chamar um amigo</p>
              <h3 className="mt-2 text-2xl">Um Leon, várias pessoas.</h3>
            </div>
            <img
              src="/mascote/comemorando.png"
              alt=""
              width={640}
              height={640}
              loading="lazy"
              className="-mt-2 w-24 shrink-0"
            />
          </div>
          <ol className="text-suave mt-4 space-y-3 leading-relaxed">
            <li>
              <b className="text-texto">1.</b> Seu amigo manda &ldquo;oi&rdquo; para o seu bot e recebe o ID
              dele.
            </li>
            <li>
              <b className="text-texto">2.</b> Ele te passa o número. Você roda o comando e cola{' '}
              <b className="text-texto">o seu ID e o dele, separados por vírgula</b> (o comando troca a lista
              inteira, então não esqueça o seu).
            </li>
          </ol>
          <Comando linhas={['npx wrangler secret put ALLOWED_CHAT_IDS', '# ex.: 123456789,987654321']} />
          <p className="text-suave mt-4 text-sm leading-relaxed">
            Vale na hora, sem novo deploy. Cada pessoa tem o próprio nível, histórico e perguntas do dia;
            todos dividem a mesma cota grátis de IA, que sobra para 2 ou 3 pessoas. Para tirar alguém, rode de
            novo sem o ID dela.
          </p>
        </div>

        <div className="bg-cartao border-linha min-w-0 rounded-3xl border p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-suave text-sm font-bold tracking-wide uppercase">Deu errado?</p>
              <h3 className="mt-2 text-2xl">Os três casos comuns.</h3>
            </div>
            <img
              src="/mascote/confuso.png"
              alt=""
              width={640}
              height={640}
              loading="lazy"
              className="-mt-2 w-24 shrink-0"
            />
          </div>
          <dl className="mt-4 space-y-4 leading-relaxed">
            <div>
              <dt className="font-bold">O bot não responde nada</dt>
              <dd className="text-suave">
                Abra <Codigo>api.telegram.org/botTOKEN/getWebhookInfo</Codigo> no navegador: o campo{' '}
                <Codigo>last_error_message</Codigo> diz o problema. Quase sempre é a URL ou o{' '}
                <Codigo>secret_token</Codigo> diferente do <Codigo>WEBHOOK_SECRET</Codigo>.
              </dd>
            </div>
            <div>
              <dt className="font-bold">Ele só responde com o seu ID</dt>
              <dd className="text-suave">Falta liberar você (passo 7), ou o número foi colado errado.</dd>
            </div>
            <div>
              <dt className="font-bold">&ldquo;Me enrolei na língua&rdquo;</dt>
              <dd className="text-suave">
                Chave de IA errada ou cota do dia acabou. Rode <Codigo>npx wrangler tail</Codigo> e mande uma
                mensagem: o erro aparece ao vivo.
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}
