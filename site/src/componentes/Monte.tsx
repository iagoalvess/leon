import type { ReactNode } from 'react'
import { CabecaSecao, Codigo, Comando, LINKS, Numero, Pilula } from './base'

const link = (href: string, texto: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-texto font-bold underline">
    {texto}
  </a>
)

const PASSOS: { titulo: string; texto: ReactNode; acao?: ReactNode }[] = [
  {
    titulo: 'Crie o seu bot no Telegram',
    texto: (
      <>
        No {link(LINKS.botfather, '@BotFather')}, mande <Codigo>/newbot</Codigo>, escolha um nome e um usuário
        terminado em <Codigo>bot</Codigo>. Guarde o <b className="text-texto">token</b> que ele devolve.
      </>
    ),
  },
  {
    titulo: 'Pegue as duas chaves de IA',
    texto: (
      <>
        Uma no {link(LINKS.groq, 'Groq')} (<i>Create API Key</i>) e outra no{' '}
        {link(LINKS.gemini, 'Google AI Studio')} (<i>Create API key</i>). Nenhuma pede cartão; no Google, não
        ative o faturamento.
      </>
    ),
  },
  {
    titulo: 'Clique em “Deploy to Cloudflare”',
    texto: (
      <>
        Entre com a sua conta do Cloudflare e do GitHub (as duas grátis). O Cloudflare copia o Leon para a sua
        conta, cria o banco e pede três valores: o token e as duas chaves. Cole e confirme.
      </>
    ),
    acao: (
      <a href={LINKS.deploy} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block">
        <img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" height={32} />
      </a>
    ),
  },
  {
    titulo: 'Abra a página de configuração',
    texto: (
      <>
        No fim, o Cloudflare mostra o endereço do seu Leon. Abra-o: a página confere o token, as chaves e o
        banco, liga o Telegram sozinha e mostra o botão <b className="text-texto">Abrir no Telegram</b>. Toque
        em <i>Start</i> e pronto: você é o dono.
      </>
    ),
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
            Quatro passos, <span className="sublinhado">sem terminal</span>.
          </>
        }
      >
        <p>
          O código é aberto e cada pessoa sobe o próprio Leon, nos planos grátis: Cloudflare para rodar e
          guardar, Groq e Gemini para pensar e ouvir. Uns 10 minutos, quase tudo é criar as contas.
        </p>
      </CabecaSecao>

      <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <ol className="space-y-3">
            {PASSOS.map((p, i) => (
              <li key={p.titulo} className="bg-cartao border-linha flex gap-4 rounded-3xl border p-5 sm:p-6">
                <Numero n={i + 1} />
                <div className="min-w-0 grow">
                  <h3 className="text-lg">{p.titulo}</h3>
                  <p className="text-suave mt-1 leading-relaxed">{p.texto}</p>
                  {p.acao}
                </div>
              </li>
            ))}
          </ol>

          <details className="group border-linha mt-3 rounded-3xl border">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-bold sm:px-6 [&::-webkit-details-marker]:hidden">
              Prefere o terminal?
              <span
                aria-hidden="true"
                className="bg-cartao grid size-8 shrink-0 place-items-center rounded-full text-xl leading-none transition group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="text-suave px-5 pb-6 leading-relaxed sm:px-6">
              Com Node 22 e Git: depois dos passos 1 e 2, os comandos abaixo publicam o Leon (o banco é criado
              no deploy). Os três <Codigo>secret put</Codigo> pedem o token e as chaves. Depois, siga o passo
              4.
              <Comando
                linhas={[
                  'git clone https://github.com/iagoalvess/leon.git',
                  'cd leon/bot',
                  'npm install',
                  'npx wrangler login',
                  'npx wrangler deploy',
                  'npx wrangler secret put TELEGRAM_TOKEN',
                  'npx wrangler secret put GROQ_API_KEY',
                  'npx wrangler secret put GEMINI_API_KEY',
                ]}
              />
            </div>
          </details>
        </div>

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
            Sem servidor ligado e sem cartão. Roda na sua conta do Cloudflare; para você e alguns amigos, os
            planos grátis sobram.
          </p>
          <Pilula href={LINKS.deploy} externo grande className="mt-6 w-full">
            Deploy to Cloudflare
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
              <h3 className="mt-2 text-2xl">Tudo pelo Telegram.</h3>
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
              <b className="text-texto">1.</b> Seu amigo manda &ldquo;oi&rdquo; para o seu bot.
            </li>
            <li>
              <b className="text-texto">2.</b> Chega para você: &ldquo;Fulano quer usar o seu Leon&rdquo;, com
              um <Codigo>/liberar</Codigo> para tocar. Tocou, ele já pode conversar.
            </li>
          </ol>
          <p className="text-suave mt-4 text-sm leading-relaxed">
            <Codigo>/pessoas</Codigo> mostra quem usa, e dali dá para <Codigo>/remover</Codigo>. Cada pessoa
            tem o próprio nível, histórico e perguntas do dia; todos dividem a mesma cota grátis de IA, que
            sobra para 2 ou 3 pessoas.
          </p>
        </div>

        <div className="bg-cartao border-linha min-w-0 rounded-3xl border p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-suave text-sm font-bold tracking-wide uppercase">Deu errado?</p>
              <h3 className="mt-2 text-2xl">Abra a página do seu Leon.</h3>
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
          <p className="text-suave mt-4 leading-relaxed">
            O endereço do seu Leon (algo como <Codigo>leon.seu-nome.workers.dev</Codigo>) abre uma página que
            confere cada peça e mostra ✅ ou ❌, com o que fazer em cada caso.
          </p>
          <dl className="mt-4 space-y-3 leading-relaxed">
            <div>
              <dt className="font-bold">Chave ou token com ❌</dt>
              <dd className="text-suave">
                No Cloudflare, abra o Worker → <i>Settings</i> → <i>Variables and Secrets</i>, troque o valor
                e recarregue a página.
              </dd>
            </div>
            <div>
              <dt className="font-bold">&ldquo;Me enrolei na língua&rdquo;</dt>
              <dd className="text-suave">
                A cota grátis de IA do dia acabou, ou uma chave parou de valer. A página mostra qual; a cota
                volta no dia seguinte.
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}
